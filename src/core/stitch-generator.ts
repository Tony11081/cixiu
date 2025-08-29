import { 
  StitchPoint, 
  StitchPath, 
  GeneratedDesign, 
  StitchType,
  UnderlayType,
  ProcessingParameters,
  FabricPresetParameters 
} from "@/types/embroidery";
import { ImageRegion, Point } from "./image-processor";

export interface StitchGenerationOptions {
  stitchDensity: number;
  pullCompensation: number;
  underlayEnabled: boolean;
  underlayType: UnderlayType;
  maxStitchLength: number;
  minStitchLength: number;
  fabricParameters?: FabricPresetParameters;
}

export class StitchGenerator {
  
  /**
   * Generate embroidery design from processed image regions
   */
  static async generateDesign(
    regions: ImageRegion[],
    parameters: ProcessingParameters,
    fabricParams?: FabricPresetParameters
  ): Promise<GeneratedDesign> {
    try {
      const options: StitchGenerationOptions = {
        stitchDensity: parameters.stitchDensity,
        pullCompensation: parameters.pullCompensation,
        underlayEnabled: parameters.underlayEnabled,
        underlayType: parameters.underlayType,
        maxStitchLength: 12, // mm
        minStitchLength: 1,  // mm
        fabricParameters: fabricParams,
      };

      const paths: StitchPath[] = [];
      let totalStitches = 0;
      let colorChanges = 0;
      let jumps = 0;
      let trims = 0;

      // Process each region
      for (let i = 0; i < regions.length; i++) {
        const region = regions[i];
        
        // Generate underlay if enabled
        if (options.underlayEnabled && region.area > 200) {
          const underlayPath = this.generateUnderlay(region, options);
          if (underlayPath.points.length > 0) {
            paths.push(underlayPath);
            totalStitches += underlayPath.points.length;
          }
        }

        // Generate main stitching
        const mainPath = this.generateStitchPath(region, options);
        if (mainPath.points.length > 0) {
          paths.push(mainPath);
          totalStitches += mainPath.points.length;
          
          // Count color changes
          if (i > 0 && regions[i-1].color !== region.color) {
            colorChanges++;
          }
        }
      }

      // Calculate bounds
      const bounds = this.calculateBounds(paths);

      // Estimate timing (approximate 800-1200 stitches per minute)
      const estimatedTime = Math.ceil(totalStitches / 1000);

      const design: GeneratedDesign = {
        paths,
        bounds,
        statistics: {
          totalStitches,
          colorChanges,
          jumps,
          trims,
          estimatedTime,
        },
        colorMapping: regions.map(region => ({
          originalColor: region.color,
          threadColor: {
            code: "RAY40",
            name: "Bright Red",
            hex: region.color,
            rgb: this.hexToRgb(region.color),
            brand: "Madeira",
            type: "Rayon",
          },
          usage: Math.round((region.area / regions.reduce((sum, r) => sum + r.area, 0)) * 100),
        })),
      };

      return design;
      
    } catch (error) {
      console.error("Error generating stitches:", error);
      throw new Error("Failed to generate embroidery design");
    }
  }

  /**
   * Generate run stitches (for thin lines and outlines)
   */
  static generateRunStitch(
    contour: Point[],
    options: StitchGenerationOptions
  ): StitchPoint[] {
    const points: StitchPoint[] = [];
    
    for (let i = 0; i < contour.length - 1; i++) {
      const start = contour[i];
      const end = contour[i + 1];
      
      // Calculate distance
      const distance = Math.sqrt(
        Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2)
      );
      
      // Break long segments into smaller stitches
      if (distance > options.maxStitchLength) {
        const segments = Math.ceil(distance / options.maxStitchLength);
        for (let j = 0; j <= segments; j++) {
          const t = j / segments;
          points.push({
            x: Math.round(start.x + (end.x - start.x) * t),
            y: Math.round(start.y + (end.y - start.y) * t),
            type: "normal",
          });
        }
      } else {
        points.push({ x: start.x, y: start.y, type: "normal" });
      }
    }
    
    // Add final point
    const lastPoint = contour[contour.length - 1];
    points.push({ x: lastPoint.x, y: lastPoint.y, type: "normal" });
    
    return this.applyPullCompensation(points, options.pullCompensation);
  }

  /**
   * Generate satin stitches (for smooth filled areas)
   */
  static generateSatinStitch(
    region: ImageRegion,
    options: StitchGenerationOptions
  ): StitchPoint[] {
    const points: StitchPoint[] = [];
    const bounds = region.bounds;
    
    // Determine stitch direction (usually perpendicular to the longest side)
    const isVertical = bounds.height > bounds.width;
    const stitchSpacing = 0.4; // mm between satin stitches
    
    if (isVertical) {
      // Vertical satin stitches
      for (let x = bounds.x; x < bounds.x + bounds.width; x += stitchSpacing) {
        points.push({
          x: Math.round(x),
          y: bounds.y,
          type: "normal",
        });
        points.push({
          x: Math.round(x),
          y: bounds.y + bounds.height,
          type: "normal",
        });
      }
    } else {
      // Horizontal satin stitches
      for (let y = bounds.y; y < bounds.y + bounds.height; y += stitchSpacing) {
        points.push({
          x: bounds.x,
          y: Math.round(y),
          type: "normal",
        });
        points.push({
          x: bounds.x + bounds.width,
          y: Math.round(y),
          type: "normal",
        });
      }
    }
    
    return this.applyPullCompensation(points, options.pullCompensation);
  }

  /**
   * Generate fill stitches (for large areas)
   */
  static generateFillStitch(
    region: ImageRegion,
    options: StitchGenerationOptions
  ): StitchPoint[] {
    const points: StitchPoint[] = [];
    const bounds = region.bounds;
    const rowSpacing = options.stitchDensity || 0.6; // mm between rows
    
    let direction = 1; // 1 for left-to-right, -1 for right-to-left
    
    for (let y = bounds.y; y < bounds.y + bounds.height; y += rowSpacing) {
      if (direction === 1) {
        // Left to right
        points.push({
          x: bounds.x,
          y: Math.round(y),
          type: "normal",
        });
        points.push({
          x: bounds.x + bounds.width,
          y: Math.round(y),
          type: "normal",
        });
      } else {
        // Right to left
        points.push({
          x: bounds.x + bounds.width,
          y: Math.round(y),
          type: "normal",
        });
        points.push({
          x: bounds.x,
          y: Math.round(y),
          type: "normal",
        });
      }
      
      direction *= -1; // Alternate direction
    }
    
    return this.applyPullCompensation(points, options.pullCompensation);
  }

  /**
   * Generate underlay stitching
   */
  static generateUnderlay(
    region: ImageRegion,
    options: StitchGenerationOptions
  ): StitchPath {
    const points: StitchPoint[] = [];
    
    switch (options.underlayType) {
      case "edge-run":
        // Run stitch around the edge
        if (region.contours.length > 0) {
          const edgePoints = this.generateRunStitch(region.contours[0], {
            ...options,
            maxStitchLength: options.maxStitchLength * 1.5, // Longer stitches for underlay
          });
          points.push(...edgePoints);
        }
        break;
        
      case "zigzag":
        // Zigzag pattern across the region
        const bounds = region.bounds;
        const spacing = 2; // mm
        
        for (let y = bounds.y; y < bounds.y + bounds.height; y += spacing * 2) {
          points.push({ x: bounds.x, y: Math.round(y), type: "normal" });
          points.push({ x: bounds.x + bounds.width, y: Math.round(y + spacing), type: "normal" });
          points.push({ x: bounds.x, y: Math.round(y + spacing * 2), type: "normal" });
        }
        break;
        
      default:
        // No underlay
        break;
    }
    
    return {
      points: this.applyPullCompensation(points, options.pullCompensation * 0.5), // Less compensation for underlay
      color: region.color,
      stitchType: "run",
      density: options.stitchDensity * 0.7,
    };
  }

  /**
   * Generate stitch path for a region based on its recommended stitch type
   */
  static generateStitchPath(
    region: ImageRegion,
    options: StitchGenerationOptions
  ): StitchPath {
    let points: StitchPoint[] = [];
    
    switch (region.recommendedStitch) {
      case "run":
        if (region.contours.length > 0) {
          points = this.generateRunStitch(region.contours[0], options);
        }
        break;
        
      case "satin":
        points = this.generateSatinStitch(region, options);
        break;
        
      case "fill":
        points = this.generateFillStitch(region, options);
        break;
    }
    
    return {
      points,
      color: region.color,
      stitchType: region.recommendedStitch,
      density: options.stitchDensity,
    };
  }

  /**
   * Apply pull compensation to stitch points
   */
  static applyPullCompensation(
    points: StitchPoint[],
    compensationPercent: number
  ): StitchPoint[] {
    if (compensationPercent === 0) return points;
    
    const compensation = compensationPercent / 100;
    
    return points.map(point => ({
      ...point,
      x: Math.round(point.x * (1 + compensation)),
      y: Math.round(point.y * (1 + compensation * 0.5)), // Less compensation in Y direction
    }));
  }

  /**
   * Optimize stitch path to minimize jumps and color changes
   */
  static optimizePaths(paths: StitchPath[]): StitchPath[] {
    // Group paths by color
    const colorGroups = new Map<string, StitchPath[]>();
    
    for (const path of paths) {
      if (!colorGroups.has(path.color)) {
        colorGroups.set(path.color, []);
      }
      colorGroups.get(path.color)!.push(path);
    }
    
    // Reorder to minimize travel distance
    const optimizedPaths: StitchPath[] = [];
    
    for (const [color, colorPaths] of colorGroups) {
      // Sort paths to minimize jumps within the same color
      const sortedPaths = this.sortPathsByDistance(colorPaths);
      optimizedPaths.push(...sortedPaths);
    }
    
    return optimizedPaths;
  }

  /**
   * Sort paths to minimize travel distance
   */
  static sortPathsByDistance(paths: StitchPath[]): StitchPath[] {
    if (paths.length <= 1) return paths;
    
    const sorted: StitchPath[] = [paths[0]];
    const remaining = paths.slice(1);
    
    while (remaining.length > 0) {
      const lastPath = sorted[sorted.length - 1];
      const lastPoint = lastPath.points[lastPath.points.length - 1];
      
      let minDistance = Infinity;
      let closestIndex = 0;
      
      for (let i = 0; i < remaining.length; i++) {
        const firstPoint = remaining[i].points[0];
        const distance = Math.sqrt(
          Math.pow(lastPoint.x - firstPoint.x, 2) + 
          Math.pow(lastPoint.y - firstPoint.y, 2)
        );
        
        if (distance < minDistance) {
          minDistance = distance;
          closestIndex = i;
        }
      }
      
      sorted.push(remaining.splice(closestIndex, 1)[0]);
    }
    
    return sorted;
  }

  /**
   * Calculate bounds of all paths
   */
  private static calculateBounds(paths: StitchPath[]) {
    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;
    
    for (const path of paths) {
      for (const point of path.points) {
        minX = Math.min(minX, point.x);
        minY = Math.min(minY, point.y);
        maxX = Math.max(maxX, point.x);
        maxY = Math.max(maxY, point.y);
      }
    }
    
    return {
      minX,
      minY,
      maxX,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
    };
  }

  /**
   * Convert hex color to RGB
   */
  private static hexToRgb(hex: string): [number, number, number] {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result 
      ? [
          parseInt(result[1], 16),
          parseInt(result[2], 16),
          parseInt(result[3], 16)
        ]
      : [0, 0, 0];
  }
}