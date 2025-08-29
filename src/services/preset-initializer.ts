import { insertFabricPreset, getSystemFabricPresets } from "@/models/embroidery";
import fabricPresetsData from "@/presets/fabric-presets.json";

export class PresetInitializer {
  
  /**
   * Initialize system fabric presets from JSON file
   */
  static async initializeFabricPresets(): Promise<void> {
    try {
      console.log("Initializing fabric presets...");
      
      // Check if presets already exist
      const existingPresets = await getSystemFabricPresets();
      if (existingPresets.length > 0) {
        console.log(`${existingPresets.length} fabric presets already exist, skipping initialization`);
        return;
      }

      // Insert each preset
      const insertedPresets = [];
      
      for (const preset of fabricPresetsData.presets) {
        try {
          const insertedPreset = await insertFabricPreset({
            preset_name: preset.preset_name,
            fabric_type: preset.fabric_type,
            needle_type: preset.needle_type,
            thread_weight: preset.thread_weight,
            hoop_pressure: preset.hoop_pressure,
            stabilizer_type: preset.stabilizer_type,
            max_width_mm: preset.max_width_mm,
            max_height_mm: preset.max_height_mm,
            stitch_density: preset.stitch_density,
            pull_compensation: preset.pull_compensation,
            underlay_settings: JSON.stringify(preset.underlay_settings),
            parameters: JSON.stringify(preset.parameters),
            is_system_preset: true,
            created_at: new Date(),
          });
          
          if (insertedPreset) {
            insertedPresets.push(insertedPreset);
            console.log(`✓ Inserted preset: ${preset.preset_name}`);
          }
        } catch (error) {
          console.error(`✗ Failed to insert preset ${preset.preset_name}:`, error);
        }
      }

      console.log(`Fabric presets initialization completed. ${insertedPresets.length} presets added.`);
      
    } catch (error) {
      console.error("Error initializing fabric presets:", error);
      throw error;
    }
  }

  /**
   * Get preset recommendations based on fabric type
   */
  static getPresetRecommendations(fabricType: string): {
    primary: string;
    alternatives: string[];
    warnings: string[];
  } {
    const recommendations = {
      cotton: {
        primary: "Cotton Standard",
        alternatives: ["Cotton Premium"],
        warnings: ["Pre-wash cotton to prevent shrinkage", "Test thread tension on sample"]
      },
      knit: {
        primary: "Jersey Knit", 
        alternatives: ["Hoodie Fleece"],
        warnings: ["Use ballpoint needles", "Avoid excessive hoop pressure", "Cut-away stabilizer recommended"]
      },
      hoodie: {
        primary: "Hoodie Fleece",
        alternatives: ["Jersey Knit"],
        warnings: ["Heavy stabilizer required", "Reduce machine speed", "Watch for fabric stretch"]
      },
      canvas: {
        primary: "Canvas Duck",
        alternatives: ["Denim Heavy"],
        warnings: ["Heavy duty needles required", "May require multiple passes", "High hoop pressure needed"]
      },
      terry: {
        primary: "Terry Towel",
        alternatives: [],
        warnings: ["Water-soluble topping required", "Reduce stitch density", "Expect some pile crushing"]
      },
      leather: {
        primary: "Synthetic Leather",
        alternatives: [],
        warnings: ["Leather needles required", "No underlay needed", "Avoid excessive penetration"]
      },
      denim: {
        primary: "Denim Heavy",
        alternatives: ["Canvas Duck"],
        warnings: ["Heavy duty needles", "Pre-wash recommended", "Watch for needle deflection"]
      },
      silk: {
        primary: "Silk Delicate",
        alternatives: [],
        warnings: ["Sharp needles required", "Very light hoop pressure", "Test on sample first"]
      }
    };

    const fabricKey = fabricType.toLowerCase();
    return recommendations[fabricKey as keyof typeof recommendations] || {
      primary: "Cotton Standard",
      alternatives: ["Cotton Premium"],
      warnings: ["Unknown fabric type - use cotton settings as base", "Test thoroughly before production"]
    };
  }

  /**
   * Validate preset compatibility with project parameters
   */
  static validatePresetCompatibility(
    presetName: string,
    projectWidth: number,
    projectHeight: number,
    colorCount: number
  ): {
    compatible: boolean;
    issues: string[];
    adjustments: string[];
  } {
    const preset = fabricPresetsData.presets.find(p => p.preset_name === presetName);
    if (!preset) {
      return {
        compatible: false,
        issues: ["Preset not found"],
        adjustments: []
      };
    }

    const issues: string[] = [];
    const adjustments: string[] = [];
    let compatible = true;

    // Check size limits
    if (projectWidth > preset.max_width_mm) {
      issues.push(`Design width (${projectWidth}mm) exceeds preset limit (${preset.max_width_mm}mm)`);
      adjustments.push(`Reduce design width to ${preset.max_width_mm}mm or less`);
      compatible = false;
    }

    if (projectHeight > preset.max_height_mm) {
      issues.push(`Design height (${projectHeight}mm) exceeds preset limit (${preset.max_height_mm}mm)`);
      adjustments.push(`Reduce design height to ${preset.max_height_mm}mm or less`);
      compatible = false;
    }

    // Color recommendations
    if (colorCount > 8 && preset.fabric_type === "terry") {
      issues.push("Too many colors for terry fabric");
      adjustments.push("Reduce colors to 6 or fewer for terry towel");
    }

    if (colorCount > 10 && preset.fabric_type === "silk") {
      issues.push("Too many colors for delicate silk");
      adjustments.push("Reduce colors to 8 or fewer for silk");
    }

    // Fabric-specific warnings
    if (preset.fabric_type === "knit" && projectWidth > 120) {
      adjustments.push("Consider reducing size for knit fabric stability");
    }

    if (preset.fabric_type === "leather" && colorCount > 6) {
      adjustments.push("Leather works best with fewer colors");
    }

    return {
      compatible,
      issues,
      adjustments
    };
  }

  /**
   * Get optimal settings for specific scenarios
   */
  static getOptimalSettings(scenario: {
    fabricType: string;
    designType: "logo" | "text" | "decorative" | "patch";
    complexity: number;
    size: { width: number; height: number };
  }): {
    recommendedPreset: string;
    adjustments: Record<string, any>;
    reasoning: string[];
  } {
    const { fabricType, designType, complexity, size } = scenario;
    
    // Base preset selection
    const baseRecommendation = this.getPresetRecommendations(fabricType);
    let recommendedPreset = baseRecommendation.primary;
    
    const adjustments: Record<string, any> = {};
    const reasoning: string[] = [];

    // Design type adjustments
    if (designType === "text") {
      if (size.width < 30 || size.height < 8) {
        adjustments.stitchDensity = 0.4;
        reasoning.push("Reduced density for small text readability");
      }
      adjustments.underlayEnabled = true;
      adjustments.underlayType = "edge-run";
      reasoning.push("Edge-run underlay recommended for text stability");
    }

    if (designType === "logo") {
      if (complexity > 70) {
        adjustments.qualityMode = "high";
        adjustments.stitchDensity = 0.5;
        reasoning.push("High quality mode for complex logo");
      }
    }

    if (designType === "patch") {
      adjustments.underlayEnabled = true;
      adjustments.underlayType = "zigzag";
      adjustments.pullCompensation = Math.min(adjustments.pullCompensation || 2, 1);
      reasoning.push("Zigzag underlay and minimal pull compensation for patches");
    }

    // Complexity adjustments
    if (complexity > 80) {
      adjustments.stitchDensity = Math.max((adjustments.stitchDensity || 0.6) - 0.1, 0.4);
      adjustments.maxSpeed = 600;
      reasoning.push("Reduced density and speed for high complexity design");
    }

    if (complexity < 30) {
      adjustments.stitchDensity = Math.min((adjustments.stitchDensity || 0.6) + 0.1, 1.0);
      reasoning.push("Increased density for simple design");
    }

    // Size adjustments
    if (size.width > 200 || size.height > 120) {
      if (fabricType.includes('knit')) {
        recommendedPreset = "Cotton Standard"; // More stable for large knit designs
        reasoning.push("Cotton preset recommended for large designs on knit");
      }
      adjustments.hoopPressure = "medium-high";
      reasoning.push("Increased hoop pressure for large designs");
    }

    if (size.width < 50 && size.height < 30) {
      adjustments.stitchDensity = Math.max((adjustments.stitchDensity || 0.6) - 0.2, 0.3);
      reasoning.push("Reduced density for small design");
    }

    return {
      recommendedPreset,
      adjustments,
      reasoning
    };
  }
}