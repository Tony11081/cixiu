import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { AIAnalysisResult, ProcessingParameters } from "@/types/embroidery";
import { ProcessedImage, ImageRegion } from "@/core/image-processor";

export interface ImageAnalysisRequest {
  imageUrl: string;
  originalParameters: ProcessingParameters;
  processedImageData: ProcessedImage;
}

export class ImageAnalyzer {
  
  /**
   * Analyze image for embroidery suitability and optimization
   */
  static async analyzeImage(request: ImageAnalysisRequest): Promise<AIAnalysisResult> {
    try {
      const prompt = this.buildAnalysisPrompt(request);
      
      const { text } = await generateText({
        model: openai("gpt-4o"),
        prompt,
        temperature: 0.3, // Low temperature for consistent analysis
      });

      // Parse the AI response and structure it
      const analysis = this.parseAnalysisResponse(text, request);
      
      return analysis;
      
    } catch (error) {
      console.error("Error analyzing image:", error);
      throw new Error("Failed to analyze image");
    }
  }

  /**
   * Build detailed analysis prompt for the AI model
   */
  private static buildAnalysisPrompt(request: ImageAnalysisRequest): string {
    const { processedImageData, originalParameters } = request;
    
    return `You are an expert embroidery digitizer with 20+ years of experience. Analyze this image for embroidery conversion and provide detailed recommendations.

IMAGE ANALYSIS DATA:
- Image dimensions: ${processedImageData.width} x ${processedImageData.height} pixels
- Detected colors: ${processedImageData.colorCount} (${processedImageData.colors.join(", ")})
- Number of regions: ${processedImageData.regions.length}
- Target size: ${originalParameters.maxWidth} x ${originalParameters.maxHeight} mm
- Quality mode: ${originalParameters.qualityMode}

REGION DETAILS:
${processedImageData.regions.map((region, index) => `
Region ${index + 1}:
- Color: ${region.color}
- Area: ${region.area} pixels²
- Bounds: ${region.bounds.width} x ${region.bounds.height} pixels
- Complexity: ${region.complexity.toFixed(1)}
- Recommended stitch: ${region.recommendedStitch}
- Contours: ${region.contours.length}
`).join("")}

CURRENT PARAMETERS:
- Color count limit: ${originalParameters.colorCount}
- Stitch density: ${originalParameters.stitchDensity}
- Remove background: ${originalParameters.removeBackground}
- Stitch types: ${originalParameters.stitchTypes.join(", ")}
- Pull compensation: ${originalParameters.pullCompensation}%
- Underlay: ${originalParameters.underlayEnabled ? originalParameters.underlayType : "disabled"}

Please provide a comprehensive analysis in the following JSON format:

{
  "complexity": <0-100 score>,
  "recommendedColors": <number>,
  "recommendedSize": {
    "width": <mm>,
    "height": <mm>
  },
  "recommendedStitchTypes": ["run", "satin", "fill"],
  "qualityPrediction": <0-100 score>,
  "risks": [
    "<risk description>"
  ],
  "optimizations": [
    "<optimization suggestion>"
  ],
  "fabricCompatibility": {
    "cotton": <0-100 score>,
    "knit": <0-100 score>,
    "hoodie": <0-100 score>,
    "canvas": <0-100 score>,
    "terry": <0-100 score>,
    "leather": <0-100 score>,
    "denim": <0-100 score>,
    "silk": <0-100 score>
  }
}

Consider these factors in your analysis:
1. Design complexity and detail level
2. Color transitions and gradients
3. Small details and fine lines
4. Large solid areas
5. Text readability at the target size
6. Stitch count efficiency
7. Thread tension issues
8. Registration problems
9. Fabric compatibility
10. Production feasibility

Provide specific, actionable recommendations based on professional embroidery standards.`;
  }

  /**
   * Parse AI response and structure the analysis result
   */
  private static parseAnalysisResponse(
    response: string,
    request: ImageAnalysisRequest
  ): AIAnalysisResult {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsedResponse = JSON.parse(jsonMatch[0]);
        
        // Validate and structure the response
        const analysis: AIAnalysisResult = {
          complexity: Math.max(0, Math.min(100, parsedResponse.complexity || 50)),
          recommendedColors: Math.max(2, Math.min(12, parsedResponse.recommendedColors || request.originalParameters.colorCount)),
          recommendedSize: {
            width: Math.max(10, Math.min(360, parsedResponse.recommendedSize?.width || request.originalParameters.maxWidth)),
            height: Math.max(10, Math.min(200, parsedResponse.recommendedSize?.height || request.originalParameters.maxHeight)),
          },
          recommendedStitchTypes: this.validateStitchTypes(parsedResponse.recommendedStitchTypes),
          qualityPrediction: Math.max(0, Math.min(100, parsedResponse.qualityPrediction || 75)),
          risks: Array.isArray(parsedResponse.risks) ? parsedResponse.risks.slice(0, 10) : [],
          optimizations: Array.isArray(parsedResponse.optimizations) ? parsedResponse.optimizations.slice(0, 10) : [],
          fabricCompatibility: this.validateFabricCompatibility(parsedResponse.fabricCompatibility),
        };
        
        return analysis;
      }
    } catch (error) {
      console.warn("Failed to parse AI analysis response, using fallback:", error);
    }

    // Fallback analysis if parsing fails
    return this.generateFallbackAnalysis(request);
  }

  /**
   * Validate stitch types from AI response
   */
  private static validateStitchTypes(stitchTypes: any): ("run" | "satin" | "fill")[] {
    const validTypes: ("run" | "satin" | "fill")[] = ["run", "satin", "fill"];
    
    if (!Array.isArray(stitchTypes)) {
      return ["run", "satin", "fill"];
    }
    
    const filtered = stitchTypes.filter(type => validTypes.includes(type));
    return filtered.length > 0 ? filtered : ["run", "satin", "fill"];
  }

  /**
   * Validate fabric compatibility scores
   */
  private static validateFabricCompatibility(compatibility: any): Record<string, number> {
    const fabrics = ["cotton", "knit", "hoodie", "canvas", "terry", "leather", "denim", "silk"];
    const result: Record<string, number> = {};
    
    for (const fabric of fabrics) {
      const score = compatibility?.[fabric];
      result[fabric] = typeof score === "number" ? Math.max(0, Math.min(100, score)) : 70;
    }
    
    return result;
  }

  /**
   * Generate fallback analysis when AI parsing fails
   */
  private static generateFallbackAnalysis(request: ImageAnalysisRequest): AIAnalysisResult {
    const { processedImageData, originalParameters } = request;
    
    // Calculate basic metrics
    const totalArea = processedImageData.regions.reduce((sum, region) => sum + region.area, 0);
    const avgComplexity = processedImageData.regions.reduce((sum, region) => sum + region.complexity, 0) / processedImageData.regions.length;
    
    const complexity = Math.min(100, avgComplexity + processedImageData.regions.length * 5);
    const qualityPrediction = Math.max(30, 100 - complexity * 0.5);
    
    return {
      complexity: Math.round(complexity),
      recommendedColors: Math.min(originalParameters.colorCount, processedImageData.colorCount),
      recommendedSize: {
        width: originalParameters.maxWidth,
        height: originalParameters.maxHeight,
      },
      recommendedStitchTypes: ["run", "satin", "fill"],
      qualityPrediction: Math.round(qualityPrediction),
      risks: [
        "Fallback analysis used - manual review recommended",
        complexity > 70 ? "High complexity design may require simplification" : "",
        processedImageData.colorCount > 8 ? "Many colors may increase production time" : "",
      ].filter(Boolean),
      optimizations: [
        "Consider reducing color count if possible",
        "Simplify small details for better stitching",
        "Test on sample fabric before full production",
      ],
      fabricCompatibility: {
        cotton: 85,
        knit: 70,
        hoodie: 75,
        canvas: 90,
        terry: 60,
        leather: 80,
        denim: 85,
        silk: 65,
      },
    };
  }

  /**
   * Generate design recommendations based on analysis
   */
  static generateRecommendations(analysis: AIAnalysisResult, originalParams: ProcessingParameters): string[] {
    const recommendations: string[] = [];
    
    // Color recommendations
    if (analysis.recommendedColors < originalParams.colorCount) {
      recommendations.push(`Reduce colors from ${originalParams.colorCount} to ${analysis.recommendedColors} for better quality`);
    }
    
    // Size recommendations  
    if (analysis.recommendedSize.width !== originalParams.maxWidth || 
        analysis.recommendedSize.height !== originalParams.maxHeight) {
      recommendations.push(`Adjust size to ${analysis.recommendedSize.width}x${analysis.recommendedSize.height}mm for optimal results`);
    }
    
    // Quality recommendations
    if (analysis.qualityPrediction < 70) {
      recommendations.push("Consider simplifying the design for better embroidery quality");
    }
    
    // Complexity recommendations
    if (analysis.complexity > 80) {
      recommendations.push("High complexity design - consider breaking into multiple hoopings");
    }
    
    // Fabric recommendations
    const bestFabrics = Object.entries(analysis.fabricCompatibility)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([fabric]) => fabric);
      
    recommendations.push(`Best fabric choices: ${bestFabrics.join(", ")}`);
    
    return recommendations;
  }
}