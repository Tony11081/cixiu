// Embroidery project types
export interface EmbroideryProject {
  id: number;
  uuid: string;
  user_uuid: string;
  project_name: string;
  original_image_url?: string;
  original_filename?: string;
  original_file_size?: number;
  processed_image_url?: string;
  embroidery_file_url?: string;
  file_format?: string;
  processing_status: ProcessingStatus;
  processing_stage?: ProcessingStage;
  processing_progress?: number;
  parameters?: string;
  ai_analysis?: string;
  fabric_preset?: string;
  stitch_count?: number;
  thread_colors?: number;
  design_width_mm?: number;
  design_height_mm?: number;
  quality_score?: number;
  processing_time?: number;
  error_message?: string;
  created_at?: Date;
  updated_at?: Date;
  completed_at?: Date;
}

export type ProcessingStatus = "pending" | "processing" | "completed" | "failed";
export type ProcessingStage = "init" | "analyzing" | "optimizing" | "generating" | "completed";

export interface ProcessingParameters {
  colorCount: number;
  maxWidth: number;
  maxHeight: number;
  stitchDensity: number;
  removeBackground: boolean;
  qualityMode: "high" | "standard" | "fast";
  stitchTypes: StitchType[];
  pullCompensation: number;
  underlayEnabled: boolean;
  underlayType: UnderlayType;
}

export type StitchType = "run" | "satin" | "fill";
export type UnderlayType = "edge-run" | "zigzag" | "none";

export interface AIAnalysisResult {
  complexity: number;
  recommendedColors: number;
  recommendedSize: { width: number; height: number };
  recommendedStitchTypes: StitchType[];
  qualityPrediction: number;
  risks: string[];
  optimizations: string[];
  fabricCompatibility: Record<string, number>;
}

// Fabric preset types
export interface FabricPreset {
  id: number;
  preset_name: string;
  fabric_type: string;
  needle_type?: string;
  thread_weight?: string;
  hoop_pressure?: string;
  stabilizer_type?: string;
  max_width_mm?: number;
  max_height_mm?: number;
  stitch_density?: string;
  pull_compensation?: string;
  underlay_settings?: string;
  parameters?: string;
  is_system_preset: boolean;
  created_at?: Date;
}

export interface FabricPresetParameters {
  needleSize: string;
  threadWeight: number;
  hoopPressure: string;
  stabilizer: string;
  stitchDensity: number;
  pullCompensationX: number;
  pullCompensationY: number;
  underlayDensity: number;
  maxSpeed: number;
  trimSettings: {
    autoTrim: boolean;
    jumpStitchLength: number;
  };
}

// Processing log types
export interface ProcessingLog {
  id: number;
  project_uuid: string;
  stage: string;
  status: "started" | "completed" | "failed";
  message?: string;
  processing_data?: string;
  started_at?: Date;
  completed_at?: Date;
  error_details?: string;
}

// File format types
export type EmbroideryFileFormat = "DST" | "PES" | "EXP" | "JEF";

export interface EmbroideryFileInfo {
  format: EmbroideryFileFormat;
  extension: string;
  description: string;
  machineTypes: string[];
  features: {
    supportsColors: boolean;
    supportsJumps: boolean;
    supportsTrims: boolean;
    maxStitches: number;
  };
}

// Color mapping types
export interface ThreadColor {
  code: string;
  name: string;
  hex: string;
  rgb: [number, number, number];
  brand: string;
  type: string;
}

export interface ColorMapping {
  originalColor: string;
  threadColor: ThreadColor;
  usage: number; // percentage
}

// Stitch generation types
export interface StitchPoint {
  x: number;
  y: number;
  type: "normal" | "jump" | "move" | "trim" | "color_change";
}

export interface StitchPath {
  points: StitchPoint[];
  color: string;
  stitchType: StitchType;
  density: number;
}

export interface GeneratedDesign {
  paths: StitchPath[];
  bounds: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    width: number;
    height: number;
  };
  statistics: {
    totalStitches: number;
    colorChanges: number;
    jumps: number;
    trims: number;
    estimatedTime: number; // in minutes
  };
  colorMapping: ColorMapping[];
}