// Worker服务类型定义
export interface JobData {
  projectUuid: string;
  stage: ProcessingStage;
  inputData: any;
  retryCount: number;
  createdAt: Date;
}

export type ProcessingStage = 
  | 'initialization'
  | 'image_analysis' 
  | 'expert_consultation'
  | 'image_processing'
  | 'stitch_generation'
  | 'format_conversion'
  | 'finalization'
  | 'completion';

export interface StageResult {
  success: boolean;
  data?: any;
  error?: string;
  processingTime: number;
  metadata?: Record<string, any>;
}

export interface ProcessingResult {
  success: boolean;
  data?: StitchIR;
  error?: string;
  stage: ProcessingStage;
  processingTime: number;
  metadata?: Record<string, any>;
}

export interface ProjectEvent {
  type: 'StageStarted' | 'StageCompleted' | 'StageFailed' | 'Progress' | 'RetryScheduled';
  projectUuid: string;
  stage: ProcessingStage;
  payload: any;
  timestamp: Date;
}

// 统一中间表示 (IR)
export interface StitchIR {
  version: string;
  layers: StitchLayer[];
  bounds: BoundingBox;
  metadata: ProcessingMetadata;
}

export interface StitchLayer {
  id: string;
  name: string;
  color: ThreadColor;
  paths: StitchPath[];
  stitchType: 'run' | 'satin' | 'fill';
  density: number;
}

export interface StitchPath {
  id: string;
  points: StitchPoint[];
  closed: boolean;
  direction: 'forward' | 'reverse';
}

export interface StitchPoint {
  x: number;
  y: number;
  type: 'normal' | 'jump' | 'trim' | 'color_change' | 'stop';
}

export interface BoundingBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

export interface ThreadColor {
  code: string;
  name: string;
  hex: string;
  rgb: [number, number, number];
  brand: string;
}

export interface ProcessingMetadata {
  totalStitches: number;
  colorChanges: number;
  jumps: number;
  estimatedTime: number;
  qualityScore: number;
  processingOptions: Record<string, any>;
}