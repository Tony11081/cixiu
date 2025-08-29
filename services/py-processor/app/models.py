from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any, Literal
from enum import Enum

class StitchType(str, Enum):
    RUN = "run"
    SATIN = "satin"
    FILL = "fill"

class PointType(str, Enum):
    NORMAL = "normal"
    JUMP = "jump"
    TRIM = "trim"
    COLOR_CHANGE = "color_change"
    STOP = "stop"

class ImageAnalysisRequest(BaseModel):
    image_url: str
    fabric_preset: Optional[str] = None
    constraints: Dict[str, Any] = Field(default_factory=dict)

class ImageAnalysisResponse(BaseModel):
    complexity: int = Field(ge=0, le=100, description="Image complexity score")
    recommended_colors: int = Field(ge=2, le=12, description="Optimal color count")
    recommended_size: Dict[str, int] = Field(description="Optimal dimensions in mm")
    recommended_stitch_types: List[StitchType]
    quality_prediction: int = Field(ge=0, le=100, description="Expected quality score")
    risks: List[str] = Field(description="Potential processing risks")
    optimizations: List[str] = Field(description="Suggested optimizations")
    fabric_compatibility: Dict[str, int] = Field(description="Fabric compatibility scores")

class ProcessImageRequest(BaseModel):
    image_url: str
    parameters: Dict[str, Any]
    output_size: Dict[str, int]  # width, height in mm
    color_count: int = Field(ge=2, le=12)
    remove_background: bool = False

class ProcessImageResponse(BaseModel):
    processed_image_url: str
    width: int
    height: int
    color_count: int
    colors: List[str]
    regions: List[Dict[str, Any]]
    processing_time: float

class StitchPoint(BaseModel):
    x: float
    y: float
    type: PointType = PointType.NORMAL

class StitchPath(BaseModel):
    id: str
    points: List[StitchPoint]
    closed: bool = False
    direction: Literal["forward", "reverse"] = "forward"

class ThreadColor(BaseModel):
    code: str
    name: str
    hex: str
    rgb: List[int] = Field(min_items=3, max_items=3)
    brand: str = "Madeira"

class StitchLayer(BaseModel):
    id: str
    name: str
    color: ThreadColor
    paths: List[StitchPath]
    stitch_type: StitchType
    density: float = Field(ge=0.1, le=2.0, description="Stitch density in mm")

class BoundingBox(BaseModel):
    min_x: float
    min_y: float
    max_x: float
    max_y: float
    width: float
    height: float

class ProcessingMetadata(BaseModel):
    total_stitches: int
    color_changes: int
    jumps: int
    estimated_time: int  # minutes
    quality_score: int = Field(ge=0, le=100)
    processing_options: Dict[str, Any] = Field(default_factory=dict)

class StitchIR(BaseModel):
    """统一中间表示格式"""
    version: str = "1.0.0"
    layers: List[StitchLayer]
    bounds: BoundingBox
    metadata: ProcessingMetadata

class GenerateStitchesRequest(BaseModel):
    regions: List[Dict[str, Any]]
    parameters: Dict[str, Any]
    fabric_preset: Optional[str] = None

class GenerateStitchesResponse(BaseModel):
    stitch_ir: StitchIR
    processing_time: float
    warnings: List[str] = Field(default_factory=list)

class ConvertFormatRequest(BaseModel):
    stitch_ir: StitchIR
    target_format: Literal["DST", "PES", "EXP", "JEF"]
    filename: str

class ConvertFormatResponse(BaseModel):
    file_url: str
    filename: str
    file_size: int
    format_metadata: Dict[str, Any]
    processing_time: float

class HealthCheckResponse(BaseModel):
    status: Literal["healthy", "unhealthy"]
    version: str
    uptime: float
    dependencies: Dict[str, str]  # service_name -> status
    system_info: Dict[str, Any]