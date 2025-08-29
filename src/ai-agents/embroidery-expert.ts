import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { 
  ProcessingParameters, 
  AIAnalysisResult, 
  GeneratedDesign,
  FabricPreset 
} from "@/types/embroidery";

export interface ExpertOptimizationRequest {
  originalParams: ProcessingParameters;
  aiAnalysis: AIAnalysisResult;
  fabricPreset?: FabricPreset;
  designStats?: {
    stitchCount: number;
    estimatedTime: number;
    colorChanges: number;
  };
}

export interface ExpertOptimization {
  optimizedParameters: ProcessingParameters;
  modifications: {
    parameter: string;
    oldValue: any;
    newValue: any;
    reason: string;
  }[];
  qualityImprovements: {
    category: string;
    improvement: string;
    impact: "low" | "medium" | "high";
  }[];
  warnings: string[];
  recommendations: string[];
}

export class EmbroideryExpert {
  
  /**
   * Optimize parameters using expert knowledge
   */
  static async optimizeParameters(
    request: ExpertOptimizationRequest
  ): Promise<ExpertOptimization> {
    try {
      const prompt = this.buildExpertPrompt(request);
      
      const { text } = await generateText({
        model: openai("gpt-4o"),
        prompt,
        temperature: 0.2, // Low temperature for consistent expert advice
      });

      const optimization = this.parseExpertResponse(text, request);
      
      return optimization;
      
    } catch (error) {
      console.error("Error getting expert optimization:", error);
      return this.generateFallbackOptimization(request);
    }
  }

  /**
   * Build expert consultation prompt
   */
  private static buildExpertPrompt(request: ExpertOptimizationRequest): string {
    const { originalParams, aiAnalysis, fabricPreset, designStats } = request;
    
    return `You are a master embroidery digitizer with 20 years of experience in commercial embroidery production. You've digitized thousands of designs and know all the common pitfalls and optimization techniques.

CURRENT DESIGN ANALYSIS:
- Complexity Score: ${aiAnalysis.complexity}/100
- Quality Prediction: ${aiAnalysis.qualityPrediction}/100
- Recommended Colors: ${aiAnalysis.recommendedColors}
- Recommended Size: ${aiAnalysis.recommendedSize.width}x${aiAnalysis.recommendedSize.height}mm
- Identified Risks: ${aiAnalysis.risks.join("; ")}

CURRENT PARAMETERS:
- Color Count: ${originalParams.colorCount}
- Max Size: ${originalParams.maxWidth}x${originalParams.maxHeight}mm
- Stitch Density: ${originalParams.stitchDensity}mm
- Remove Background: ${originalParams.removeBackground}
- Quality Mode: ${originalParams.qualityMode}
- Stitch Types: ${originalParams.stitchTypes.join(", ")}
- Pull Compensation: ${originalParams.pullCompensation}%
- Underlay: ${originalParams.underlayEnabled ? originalParams.underlayType : "disabled"}

FABRIC INFORMATION:
${fabricPreset ? `
- Fabric Type: ${fabricPreset.fabric_type}
- Needle: ${fabricPreset.needle_type}
- Thread Weight: ${fabricPreset.thread_weight}
- Stabilizer: ${fabricPreset.stabilizer_type}
- Max Hoop: ${fabricPreset.max_width_mm}x${fabricPreset.max_height_mm}mm
- Compatibility Score: ${aiAnalysis.fabricCompatibility[fabricPreset.fabric_type.toLowerCase()] || "unknown"}
` : "No fabric preset selected"}

${designStats ? `
CURRENT DESIGN STATS:
- Estimated Stitches: ${designStats.stitchCount}
- Estimated Time: ${designStats.estimatedTime} minutes
- Color Changes: ${designStats.colorChanges}
` : ""}

FABRIC COMPATIBILITY SCORES:
${Object.entries(aiAnalysis.fabricCompatibility)
  .map(([fabric, score]) => `- ${fabric}: ${score}/100`)
  .join("\n")}

As an expert, analyze these parameters and provide optimization recommendations. Consider:

1. PRODUCTION EFFICIENCY
   - Minimize color changes and trims
   - Optimize stitch density for speed vs quality
   - Reduce registration problems

2. QUALITY FACTORS  
   - Thread tension and pull compensation
   - Proper underlay for stability
   - Stitch direction and pathing

3. FABRIC COMPATIBILITY
   - Needle penetration force
   - Stabilizer requirements
   - Thread choice implications

4. COMMON PROBLEMS
   - Puckering and distortion
   - Thread breaks and skipped stitches
   - Poor edge definition

5. COST OPTIMIZATION
   - Material usage
   - Production time
   - Waste reduction

Respond in this exact JSON format:

{
  "optimizedParameters": {
    "colorCount": <number>,
    "maxWidth": <number>,
    "maxHeight": <number>,
    "stitchDensity": <number>,
    "removeBackground": <boolean>,
    "qualityMode": "<high|standard|fast>",
    "stitchTypes": ["<types>"],
    "pullCompensation": <number>,
    "underlayEnabled": <boolean>,
    "underlayType": "<type>"
  },
  "modifications": [
    {
      "parameter": "<parameter name>",
      "oldValue": "<old value>",
      "newValue": "<new value>",
      "reason": "<detailed reason>"
    }
  ],
  "qualityImprovements": [
    {
      "category": "<category>",
      "improvement": "<specific improvement>",
      "impact": "<low|medium|high>"
    }
  ],
  "warnings": ["<warning>"],
  "recommendations": ["<recommendation>"]
}

Focus on practical, production-tested optimizations that will improve the final embroidered result.`;
  }

  /**
   * Parse expert response
   */
  private static parseExpertResponse(
    response: string,
    request: ExpertOptimizationRequest
  ): ExpertOptimization {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        
        return {
          optimizedParameters: this.validateOptimizedParameters(parsed.optimizedParameters, request.originalParams),
          modifications: Array.isArray(parsed.modifications) ? parsed.modifications : [],
          qualityImprovements: Array.isArray(parsed.qualityImprovements) ? parsed.qualityImprovements : [],
          warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
          recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
        };
      }
    } catch (error) {
      console.warn("Failed to parse expert response:", error);
    }

    return this.generateFallbackOptimization(request);
  }

  /**
   * Validate optimized parameters
   */
  private static validateOptimizedParameters(
    optimized: any,
    original: ProcessingParameters
  ): ProcessingParameters {
    return {
      colorCount: Math.max(2, Math.min(12, optimized.colorCount || original.colorCount)),
      maxWidth: Math.max(10, Math.min(360, optimized.maxWidth || original.maxWidth)),
      maxHeight: Math.max(10, Math.min(200, optimized.maxHeight || original.maxHeight)),
      stitchDensity: Math.max(0.3, Math.min(2.0, optimized.stitchDensity || original.stitchDensity)),
      removeBackground: typeof optimized.removeBackground === 'boolean' ? optimized.removeBackground : original.removeBackground,
      qualityMode: ['high', 'standard', 'fast'].includes(optimized.qualityMode) ? optimized.qualityMode : original.qualityMode,
      stitchTypes: Array.isArray(optimized.stitchTypes) ? optimized.stitchTypes.filter((type: string) => ['run', 'satin', 'fill'].includes(type)) : original.stitchTypes,
      pullCompensation: Math.max(-10, Math.min(10, optimized.pullCompensation || original.pullCompensation)),
      underlayEnabled: typeof optimized.underlayEnabled === 'boolean' ? optimized.underlayEnabled : original.underlayEnabled,
      underlayType: ['edge-run', 'zigzag', 'none'].includes(optimized.underlayType) ? optimized.underlayType : original.underlayType,
    };
  }

  /**
   * Generate fallback optimization
   */
  private static generateFallbackOptimization(
    request: ExpertOptimizationRequest
  ): ExpertOptimization {
    const { originalParams, aiAnalysis, fabricPreset } = request;
    const modifications: any[] = [];
    let optimizedParams = { ...originalParams };

    // Basic rule-based optimizations
    
    // Color optimization
    if (aiAnalysis.recommendedColors < originalParams.colorCount) {
      modifications.push({
        parameter: "colorCount",
        oldValue: originalParams.colorCount,
        newValue: aiAnalysis.recommendedColors,
        reason: "Reducing colors improves registration and reduces production time"
      });
      optimizedParams.colorCount = aiAnalysis.recommendedColors;
    }

    // Density optimization based on complexity
    let newDensity = originalParams.stitchDensity;
    if (aiAnalysis.complexity > 80 && originalParams.stitchDensity > 0.6) {
      newDensity = 0.6;
      modifications.push({
        parameter: "stitchDensity",
        oldValue: originalParams.stitchDensity,
        newValue: newDensity,
        reason: "Reduced density for high complexity designs to prevent thread breaks"
      });
    } else if (aiAnalysis.complexity < 30 && originalParams.stitchDensity < 0.8) {
      newDensity = 0.8;
      modifications.push({
        parameter: "stitchDensity",
        oldValue: originalParams.stitchDensity,
        newValue: newDensity,
        reason: "Increased density for simple designs to improve coverage"
      });
    }
    optimizedParams.stitchDensity = newDensity;

    // Underlay optimization
    if (!originalParams.underlayEnabled && aiAnalysis.complexity > 50) {
      modifications.push({
        parameter: "underlayEnabled",
        oldValue: false,
        newValue: true,
        reason: "Underlay recommended for complex designs to improve stability"
      });
      optimizedParams.underlayEnabled = true;
      optimizedParams.underlayType = "edge-run";
    }

    // Pull compensation for fabric
    let newCompensation = originalParams.pullCompensation;
    if (fabricPreset) {
      const fabricType = fabricPreset.fabric_type.toLowerCase();
      if (fabricType.includes('knit') || fabricType.includes('jersey')) {
        newCompensation = Math.max(2, originalParams.pullCompensation);
      } else if (fabricType.includes('canvas') || fabricType.includes('denim')) {
        newCompensation = Math.min(1, originalParams.pullCompensation);
      }
      
      if (newCompensation !== originalParams.pullCompensation) {
        modifications.push({
          parameter: "pullCompensation",
          oldValue: originalParams.pullCompensation,
          newValue: newCompensation,
          reason: `Adjusted pull compensation for ${fabricType} fabric characteristics`
        });
      }
    }
    optimizedParams.pullCompensation = newCompensation;

    return {
      optimizedParameters: optimizedParams,
      modifications,
      qualityImprovements: [
        {
          category: "Stability",
          improvement: "Optimized parameters for fabric type",
          impact: "medium" as const,
        },
        {
          category: "Efficiency",
          improvement: "Reduced complexity where possible",
          impact: "low" as const,
        },
      ],
      warnings: aiAnalysis.risks,
      recommendations: [
        "Test on sample fabric before production",
        "Monitor first few pieces for quality",
        "Adjust machine tension as needed",
      ],
    };
  }

  /**
   * Generate expert tips for specific scenarios
   */
  static generateExpertTips(
    complexity: number,
    fabricType: string,
    designType: "logo" | "text" | "decorative" | "patch"
  ): string[] {
    const tips: string[] = [];

    // Complexity-based tips
    if (complexity > 80) {
      tips.push("Consider breaking complex designs into multiple hoopings");
      tips.push("Use running stitches for fine details instead of satin");
      tips.push("Increase stabilizer weight for complex designs");
    } else if (complexity < 30) {
      tips.push("Simple designs can handle higher stitch density");
      tips.push("Consider wider satin columns for bold effect");
    }

    // Fabric-specific tips
    const fabric = fabricType.toLowerCase();
    if (fabric.includes('knit') || fabric.includes('stretch')) {
      tips.push("Use cutaway stabilizer for knit fabrics");
      tips.push("Reduce stitch density to prevent fabric distortion");
      tips.push("Consider using ballpoint needles");
    } else if (fabric.includes('denim') || fabric.includes('canvas')) {
      tips.push("Use heavy-duty needles (size 90-110)");
      tips.push("May require multiple passes for thick areas");
      tips.push("Pre-wash heavy fabrics to prevent shrinkage");
    } else if (fabric.includes('silk') || fabric.includes('delicate')) {
      tips.push("Use lightweight stabilizer");
      tips.push("Reduce machine speed for delicate fabrics");
      tips.push("Test thread tension carefully");
    }

    // Design type tips
    switch (designType) {
      case "logo":
        tips.push("Maintain brand color consistency");
        tips.push("Ensure text is readable at target size");
        tips.push("Use proper registration marks");
        break;
      case "text":
        tips.push("Minimum 4mm height for readable text");
        tips.push("Use satin stitch for bold letters");
        tips.push("Consider outline fonts for small text");
        break;
      case "decorative":
        tips.push("Balance detail with stitch count");
        tips.push("Consider thread sheen effects");
        tips.push("Plan color sequence for visual impact");
        break;
      case "patch":
        tips.push("Add border for patch attachment");
        tips.push("Use dense stitching for durability");
        tips.push("Consider merrowed edge finish");
        break;
    }

    return tips;
  }

  /**
   * Estimate production costs
   */
  static estimateProductionCost(
    design: GeneratedDesign,
    fabricPreset?: FabricPreset
  ): {
    threadCost: number;
    timeCost: number;
    setupCost: number;
    totalCost: number;
    breakdown: string[];
  } {
    const stitchCount = design.statistics.totalStitches;
    const colorChanges = design.statistics.colorChanges;
    const estimatedTime = design.statistics.estimatedTime;

    // Cost factors (in USD, approximate)
    const threadCostPerKStitch = 0.02; // $0.02 per 1000 stitches
    const laborCostPerMinute = 0.5; // $0.50 per minute
    const setupCostPerColor = 2.0; // $2.00 per color change
    const baseMachineTime = 2.0; // $2.00 base setup

    const threadCost = (stitchCount / 1000) * threadCostPerKStitch;
    const timeCost = estimatedTime * laborCostPerMinute;
    const setupCost = colorChanges * setupCostPerColor + baseMachineTime;
    const totalCost = threadCost + timeCost + setupCost;

    const breakdown = [
      `Thread: $${threadCost.toFixed(2)} (${stitchCount} stitches)`,
      `Labor: $${timeCost.toFixed(2)} (${estimatedTime} minutes)`,
      `Setup: $${setupCost.toFixed(2)} (${colorChanges} color changes)`,
    ];

    if (fabricPreset && fabricPreset.fabric_type.includes('premium')) {
      const premiumUpcharge = totalCost * 0.2;
      breakdown.push(`Premium fabric: $${premiumUpcharge.toFixed(2)}`);
    }

    return {
      threadCost,
      timeCost,
      setupCost,
      totalCost,
      breakdown,
    };
  }
}