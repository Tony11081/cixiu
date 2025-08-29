import { GeneratedDesign, StitchPoint, EmbroideryFileFormat } from "@/types/embroidery";

export interface ConversionResult {
  buffer: Buffer;
  filename: string;
  metadata: {
    format: EmbroideryFileFormat;
    stitches: number;
    colors: number;
    size: { width: number; height: number };
  };
}

export class FormatConverter {
  
  /**
   * Convert embroidery design to specified format
   */
  static async convertToFormat(
    design: GeneratedDesign,
    format: EmbroideryFileFormat,
    filename: string
  ): Promise<ConversionResult> {
    try {
      let buffer: Buffer;
      
      switch (format) {
        case "DST":
          buffer = this.convertToDST(design);
          break;
        case "PES":
          buffer = this.convertToPES(design);
          break;
        case "EXP":
          buffer = this.convertToEXP(design);
          break;
        case "JEF":
          buffer = this.convertToJEF(design);
          break;
        default:
          throw new Error(`Unsupported format: ${format}`);
      }
      
      const finalFilename = this.ensureCorrectExtension(filename, format);
      
      return {
        buffer,
        filename: finalFilename,
        metadata: {
          format,
          stitches: design.statistics.totalStitches,
          colors: design.colorMapping.length,
          size: {
            width: design.bounds.width,
            height: design.bounds.height,
          },
        },
      };
      
    } catch (error) {
      console.error(`Error converting to ${format}:`, error);
      throw new Error(`Failed to convert to ${format} format`);
    }
  }

  /**
   * Convert to DST format (Tajima)
   */
  private static convertToDST(design: GeneratedDesign): Buffer {
    // DST format implementation
    const header = Buffer.alloc(512);
    
    // Write DST header
    header.write("LA:", 0);
    header.write("                    ", 3); // Label (padded to 20 chars)
    
    // Stitch count (24-bit little endian at offset 23)
    const stitchCount = design.statistics.totalStitches;
    header.writeUInt32LE(stitchCount, 23);
    
    // Color count (16-bit little endian at offset 27)
    header.writeUInt16LE(design.colorMapping.length, 27);
    
    // Design bounds
    header.writeInt32LE(design.bounds.minX, 29);
    header.writeInt32LE(design.bounds.minY, 33);
    header.writeInt32LE(design.bounds.maxX, 37);
    header.writeInt32LE(design.bounds.maxY, 41);
    
    // Stitch data
    const stitchData: Buffer[] = [header];
    
    for (const path of design.paths) {
      // Add color change if needed
      if (design.paths.indexOf(path) > 0) {
        stitchData.push(this.encodeDSTColorChange());
      }
      
      // Encode stitch points
      for (let i = 0; i < path.points.length - 1; i++) {
        const current = path.points[i];
        const next = path.points[i + 1];
        
        const dx = next.x - current.x;
        const dy = next.y - current.y;
        
        stitchData.push(this.encodeDSTStitch(dx, dy));
      }
    }
    
    // Add end-of-design marker
    stitchData.push(Buffer.from([0x00, 0x00, 0xF3]));
    
    return Buffer.concat(stitchData);
  }

  /**
   * Convert to PES format (Brother)
   */
  private static convertToPES(design: GeneratedDesign): Buffer {
    // PES format implementation (simplified)
    const header = Buffer.alloc(48);
    
    // PES signature
    header.write("#PES0001", 0);
    
    // Design info
    header.writeUInt32LE(design.statistics.totalStitches, 8);
    header.writeUInt16LE(design.colorMapping.length, 12);
    
    // Bounds
    header.writeInt16LE(Math.round(design.bounds.minX), 14);
    header.writeInt16LE(Math.round(design.bounds.minY), 16);
    header.writeInt16LE(Math.round(design.bounds.maxX), 18);
    header.writeInt16LE(Math.round(design.bounds.maxY), 20);
    
    // Color section
    const colorSection = Buffer.alloc(design.colorMapping.length * 4);
    design.colorMapping.forEach((mapping, index) => {
      const rgb = mapping.threadColor.rgb;
      colorSection[index * 4] = rgb[0];     // Red
      colorSection[index * 4 + 1] = rgb[1]; // Green
      colorSection[index * 4 + 2] = rgb[2]; // Blue
      colorSection[index * 4 + 3] = 0;      // Reserved
    });
    
    // Stitch data (simplified encoding)
    const stitchData: number[] = [];
    
    for (const path of design.paths) {
      // Color change
      if (design.paths.indexOf(path) > 0) {
        stitchData.push(0x80, 0x01); // Color change command
      }
      
      // Encode stitches
      for (const point of path.points) {
        const x = Math.round(point.x) & 0x7FF;
        const y = Math.round(point.y) & 0x7FF;
        
        stitchData.push(x & 0xFF, (x >> 8) | ((y & 0xFF) << 4));
        stitchData.push((y >> 4) & 0xFF);
      }
    }
    
    // End pattern
    stitchData.push(0xFF, 0x00);
    
    return Buffer.concat([
      header,
      colorSection,
      Buffer.from(stitchData)
    ]);
  }

  /**
   * Convert to EXP format (Melco)
   */
  private static convertToEXP(design: GeneratedDesign): Buffer {
    // EXP format implementation (simplified)
    const data: number[] = [];
    
    let lastX = 0;
    let lastY = 0;
    
    for (const path of design.paths) {
      // Color change
      if (design.paths.indexOf(path) > 0) {
        data.push(0x80, 0x01, 0x00, 0x00); // Color change
      }
      
      for (const point of path.points) {
        const dx = Math.round(point.x) - lastX;
        const dy = Math.round(point.y) - lastY;
        
        // Encode delta movement
        if (Math.abs(dx) <= 127 && Math.abs(dy) <= 127) {
          data.push(dx & 0xFF, dy & 0xFF);
        } else {
          // Long move - split into segments
          const steps = Math.max(Math.abs(dx), Math.abs(dy));
          const stepX = dx / steps;
          const stepY = dy / steps;
          
          for (let i = 0; i < steps; i++) {
            const stepDx = Math.round(stepX);
            const stepDy = Math.round(stepY);
            data.push(stepDx & 0xFF, stepDy & 0xFF);
          }
        }
        
        lastX = Math.round(point.x);
        lastY = Math.round(point.y);
      }
    }
    
    // End of design
    data.push(0x80, 0x80);
    
    return Buffer.from(data);
  }

  /**
   * Convert to JEF format (Janome)
   */
  private static convertToJEF(design: GeneratedDesign): Buffer {
    // JEF format implementation (simplified)
    const header = Buffer.alloc(116);
    
    // JEF signature
    header.writeUInt32LE(0x00000100, 0); // Version
    
    // Design info
    header.writeUInt32LE(design.statistics.totalStitches, 4);
    header.writeUInt32LE(design.colorMapping.length, 8);
    
    // Bounds (in 0.1mm units)
    header.writeInt32LE(Math.round(design.bounds.minX * 10), 12);
    header.writeInt32LE(Math.round(design.bounds.minY * 10), 16);
    header.writeInt32LE(Math.round(design.bounds.maxX * 10), 20);
    header.writeInt32LE(Math.round(design.bounds.maxY * 10), 24);
    
    // Thread colors
    const colorData = Buffer.alloc(design.colorMapping.length * 8);
    design.colorMapping.forEach((mapping, index) => {
      const offset = index * 8;
      const rgb = mapping.threadColor.rgb;
      
      colorData.writeUInt32LE(
        (rgb[0] << 16) | (rgb[1] << 8) | rgb[2], 
        offset
      );
      colorData.writeUInt32LE(0, offset + 4); // Thread type info
    });
    
    // Stitch data
    const stitchData: number[] = [];
    
    for (const path of design.paths) {
      for (const point of path.points) {
        // Convert to JEF coordinate system (centered, 0.1mm units)
        const x = Math.round((point.x - design.bounds.width / 2) * 10);
        const y = Math.round((point.y - design.bounds.height / 2) * 10);
        
        // Encode as signed 16-bit values
        stitchData.push(
          x & 0xFF, (x >> 8) & 0xFF,
          y & 0xFF, (y >> 8) & 0xFF
        );
      }
      
      // Add color change marker if not the last path
      if (path !== design.paths[design.paths.length - 1]) {
        stitchData.push(0x80, 0x16, 0x00, 0x00);
      }
    }
    
    // End marker
    stitchData.push(0x80, 0x10, 0x00, 0x00);
    
    return Buffer.concat([
      header,
      colorData,
      Buffer.from(stitchData)
    ]);
  }

  /**
   * Encode DST stitch movement
   */
  private static encodeDSTStitch(dx: number, dy: number): Buffer {
    // DST uses 3-byte encoding for each stitch
    let b1 = 0, b2 = 0, b3 = 0;
    
    // Clamp values
    dx = Math.max(-121, Math.min(121, dx));
    dy = Math.max(-121, Math.min(121, dy));
    
    // Encode X movement
    if (dx > 0) {
      b3 |= 0x01; // +X
      b1 |= dx & 0x1F;
      b2 |= (dx >> 5) & 0x0F;
    } else if (dx < 0) {
      b3 |= 0x02; // -X
      dx = -dx;
      b1 |= dx & 0x1F;
      b2 |= (dx >> 5) & 0x0F;
    }
    
    // Encode Y movement
    if (dy > 0) {
      b3 |= 0x04; // +Y
      b1 |= (dy & 0x03) << 5;
      b2 |= (dy >> 2) & 0x78;
    } else if (dy < 0) {
      b3 |= 0x08; // -Y
      dy = -dy;
      b1 |= (dy & 0x03) << 5;
      b2 |= (dy >> 2) & 0x78;
    }
    
    return Buffer.from([b1, b2, b3]);
  }

  /**
   * Encode DST color change
   */
  private static encodeDSTColorChange(): Buffer {
    return Buffer.from([0x00, 0x00, 0xC3]); // Color change command
  }

  /**
   * Ensure filename has correct extension
   */
  private static ensureCorrectExtension(
    filename: string,
    format: EmbroideryFileFormat
  ): string {
    const extension = `.${format.toLowerCase()}`;
    const baseName = filename.replace(/\.[^/.]+$/, ""); // Remove existing extension
    return `${baseName}${extension}`;
  }

  /**
   * Get format information
   */
  static getFormatInfo(format: EmbroideryFileFormat) {
    const formats = {
      DST: {
        name: "Tajima DST",
        extension: ".dst",
        description: "Professional embroidery format, widely supported",
        machineTypes: ["Tajima", "SWF", "Happy", "ZSK"],
        features: {
          supportsColors: true,
          supportsJumps: true,
          supportsTrims: true,
          maxStitches: 1000000,
        },
      },
      PES: {
        name: "Brother PES",
        extension: ".pes",
        description: "Home embroidery format for Brother machines",
        machineTypes: ["Brother", "Babylock"],
        features: {
          supportsColors: true,
          supportsJumps: true,
          supportsTrims: true,
          maxStitches: 100000,
        },
      },
      EXP: {
        name: "Melco EXP",
        extension: ".exp",
        description: "Industrial embroidery format",
        machineTypes: ["Melco", "Bernina"],
        features: {
          supportsColors: true,
          supportsJumps: true,
          supportsTrims: true,
          maxStitches: 500000,
        },
      },
      JEF: {
        name: "Janome JEF",
        extension: ".jef",
        description: "Janome home embroidery format",
        machineTypes: ["Janome", "Elna"],
        features: {
          supportsColors: true,
          supportsJumps: true,
          supportsTrims: true,
          maxStitches: 200000,
        },
      },
    };
    
    return formats[format];
  }
}