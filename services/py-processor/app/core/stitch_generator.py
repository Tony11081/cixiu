"""
StitchGenerator - Professional embroidery stitch generation
"""
import numpy as np
import cv2
from typing import Dict, List, Any, Tuple, Optional
import asyncio
import time
import structlog
from dataclasses import dataclass
from enum import Enum

from ..models import StitchIR, ProcessingRegion, StitchParameters, Stitch, StitchType, StitchLayer

logger = structlog.get_logger()

class FillPattern(Enum):
    LINEAR = "linear"
    ZIGZAG = "zigzag"
    CROSSHATCH = "crosshatch"
    CIRCULAR = "circular"
    SPIRAL = "spiral"

class SatinDirection(Enum):
    AUTO = "auto"
    HORIZONTAL = "horizontal"
    VERTICAL = "vertical"
    DIAGONAL = "diagonal"

@dataclass
class FabricPreset:
    name: str
    density: float  # stitches per mm
    underlay_density: float
    pull_compensation: float  # compensation percentage
    stabilizer_required: bool
    max_stitch_length: float  # mm
    min_stitch_length: float  # mm
    thread_tension: float
    recommended_thread_types: List[str]

class StitchGenerator:
    def __init__(self):
        self.fabric_presets = self._load_fabric_presets()
        self.thread_colors = self._load_thread_colors()
    
    def _load_fabric_presets(self) -> Dict[str, FabricPreset]:
        """Load fabric preset configurations"""
        return {
            "cotton": FabricPreset(
                name="Cotton",
                density=4.0,
                underlay_density=2.0,
                pull_compensation=0.05,
                stabilizer_required=False,
                max_stitch_length=12.0,
                min_stitch_length=1.0,
                thread_tension=3.5,
                recommended_thread_types=["cotton", "rayon", "polyester"]
            ),
            "denim": FabricPreset(
                name="Denim",
                density=3.5,
                underlay_density=2.5,
                pull_compensation=0.08,
                stabilizer_required=True,
                max_stitch_length=10.0,
                min_stitch_length=1.2,
                thread_tension=4.0,
                recommended_thread_types=["polyester", "cotton"]
            ),
            "silk": FabricPreset(
                name="Silk",
                density=5.0,
                underlay_density=1.5,
                pull_compensation=0.03,
                stabilizer_required=True,
                max_stitch_length=8.0,
                min_stitch_length=0.8,
                thread_tension=2.5,
                recommended_thread_types=["silk", "rayon"]
            ),
            "knit": FabricPreset(
                name="Knit",
                density=3.0,
                underlay_density=3.0,
                pull_compensation=0.12,
                stabilizer_required=True,
                max_stitch_length=6.0,
                min_stitch_length=1.5,
                thread_tension=2.8,
                recommended_thread_types=["polyester", "woolly_nylon"]
            ),
            "leather": FabricPreset(
                name="Leather",
                density=2.5,
                underlay_density=1.0,
                pull_compensation=0.15,
                stabilizer_required=False,
                max_stitch_length=15.0,
                min_stitch_length=2.0,
                thread_tension=5.0,
                recommended_thread_types=["polyester", "upholstery_thread"]
            )
        }
    
    def _load_thread_colors(self) -> Dict[str, Dict[str, Any]]:
        """Load thread color database"""
        return {
            "madeira_rayon": {
                "1000": {"name": "White", "rgb": [255, 255, 255]},
                "1001": {"name": "Snow White", "rgb": [250, 250, 250]},
                "1002": {"name": "Black", "rgb": [0, 0, 0]},
                "1147": {"name": "Red", "rgb": [220, 20, 60]},
                "1134": {"name": "Blue", "rgb": [0, 100, 200]},
                "1051": {"name": "Yellow", "rgb": [255, 215, 0]},
                "1049": {"name": "Green", "rgb": [34, 139, 34]},
                "1022": {"name": "Orange", "rgb": [255, 140, 0]},
                "1112": {"name": "Purple", "rgb": [128, 0, 128]},
                "1055": {"name": "Pink", "rgb": [255, 192, 203]},
            }
        }
    
    async def generate_stitches(
        self, 
        regions: List[ProcessingRegion], 
        parameters: StitchParameters,
        fabric_preset: Optional[str] = "cotton"
    ) -> Dict[str, Any]:
        """Generate professional embroidery stitches from processed regions"""
        
        start_time = time.time()
        logger.info("Starting stitch generation", 
                   regions_count=len(regions), 
                   fabric_preset=fabric_preset)
        
        fabric = self.fabric_presets.get(fabric_preset, self.fabric_presets["cotton"])
        
        # Generate stitches for each region
        stitch_layers = []
        total_stitches = 0
        
        # Sort regions by stitch order (underlay first, then fills, then details)
        sorted_regions = self._sort_regions_by_stitch_order(regions)
        
        for i, region in enumerate(sorted_regions):
            layer_stitches = await self._generate_region_stitches(
                region, parameters, fabric, layer_index=i
            )
            stitch_layers.append(layer_stitches)
            total_stitches += len(layer_stitches.stitches)
            
        # Create StitchIR
        stitch_ir = StitchIR(
            layers=stitch_layers,
            metadata={
                "total_stitches": total_stitches,
                "fabric_preset": fabric_preset,
                "generation_parameters": parameters.dict(),
                "estimated_time_minutes": self._estimate_embroidery_time(total_stitches),
                "thread_changes": len(set(s.thread_color for layer in stitch_layers for s in layer.stitches)),
                "max_extent": self._calculate_design_extent(stitch_layers),
                "density": fabric.density,
                "pull_compensation_applied": fabric.pull_compensation,
            }
        )
        
        processing_time = time.time() - start_time
        
        logger.info("Stitch generation completed",
                   total_stitches=total_stitches,
                   processing_time=processing_time)
        
        return {
            "stitch_ir": stitch_ir.dict(),
            "processing_time": processing_time,
            "generation_stats": {
                "total_stitches": total_stitches,
                "layers": len(stitch_layers),
                "thread_colors_used": len(set(s.thread_color for layer in stitch_layers for s in layer.stitches)),
                "estimated_time_minutes": stitch_ir.metadata["estimated_time_minutes"],
                "fabric_optimizations_applied": {
                    "pull_compensation": fabric.pull_compensation,
                    "density_adjustment": fabric.density,
                    "underlay_applied": fabric.underlay_density > 0,
                }
            }
        }
    
    def _sort_regions_by_stitch_order(self, regions: List[ProcessingRegion]) -> List[ProcessingRegion]:
        """Sort regions by optimal stitching order"""
        
        # Priority order: underlay -> fills -> satin -> details -> outlines
        priority_map = {
            "underlay": 0,
            "fill": 1,
            "satin": 2,
            "running": 3,
            "outline": 4,
        }
        
        def get_priority(region):
            stitch_type = region.properties.get("stitch_type", "fill")
            return priority_map.get(stitch_type, 5)
        
        return sorted(regions, key=get_priority)
    
    async def _generate_region_stitches(
        self, 
        region: ProcessingRegion, 
        parameters: StitchParameters,
        fabric: FabricPreset,
        layer_index: int
    ) -> StitchLayer:
        """Generate stitches for a single region"""
        
        stitch_type = region.properties.get("stitch_type", "fill")
        
        if stitch_type == "fill":
            stitches = await self._generate_fill_stitches(region, parameters, fabric)
        elif stitch_type == "satin":
            stitches = await self._generate_satin_stitches(region, parameters, fabric)
        elif stitch_type == "running":
            stitches = await self._generate_running_stitches(region, parameters, fabric)
        elif stitch_type == "outline":
            stitches = await self._generate_outline_stitches(region, parameters, fabric)
        else:
            stitches = await self._generate_fill_stitches(region, parameters, fabric)
        
        # Apply fabric-specific optimizations
        stitches = self._apply_fabric_optimizations(stitches, fabric)
        
        return StitchLayer(
            name=f"Layer_{layer_index}_{region.color}",
            stitches=stitches,
            thread_color=region.color,
            stitch_type=stitch_type,
            layer_index=layer_index
        )
    
    async def _generate_fill_stitches(
        self, 
        region: ProcessingRegion, 
        parameters: StitchParameters,
        fabric: FabricPreset
    ) -> List[Stitch]:
        """Generate fill stitches for a region"""
        
        contour = np.array(region.boundary, dtype=np.int32)
        pattern = FillPattern(parameters.fill_pattern)
        
        # Create fill lines based on pattern
        if pattern == FillPattern.LINEAR:
            fill_lines = self._generate_linear_fill(contour, parameters.fill_angle, fabric.density)
        elif pattern == FillPattern.ZIGZAG:
            fill_lines = self._generate_zigzag_fill(contour, parameters.fill_angle, fabric.density)
        elif pattern == FillPattern.CROSSHATCH:
            fill_lines = self._generate_crosshatch_fill(contour, parameters.fill_angle, fabric.density)
        else:
            fill_lines = self._generate_linear_fill(contour, parameters.fill_angle, fabric.density)
        
        # Convert fill lines to stitches
        stitches = []
        for line in fill_lines:
            for i in range(len(line)):
                stitch_type = StitchType.MOVE if i == 0 else StitchType.STITCH
                stitches.append(Stitch(
                    x=line[i][0],
                    y=line[i][1],
                    stitch_type=stitch_type,
                    thread_color=region.color
                ))
        
        # Add underlay if needed
        if fabric.underlay_density > 0:
            underlay_stitches = self._generate_underlay(contour, fabric)
            stitches = underlay_stitches + stitches
        
        return stitches
    
    async def _generate_satin_stitches(
        self, 
        region: ProcessingRegion, 
        parameters: StitchParameters,
        fabric: FabricPreset
    ) -> List[Stitch]:
        """Generate satin column stitches"""
        
        contour = np.array(region.boundary, dtype=np.int32)
        
        # Find centerline and rail lines for satin column
        centerline = self._find_centerline(contour)
        rail_lines = self._find_rail_lines(contour, centerline)
        
        # Generate satin stitches
        stitches = []
        direction = 1  # Alternate direction for satin
        
        for i in range(0, len(centerline), 2):
            if i + 1 < len(centerline):
                # Get perpendicular points on rails
                left_point, right_point = self._get_satin_endpoints(
                    centerline[i], rail_lines, direction
                )
                
                # Add stitches
                stitches.append(Stitch(
                    x=left_point[0], y=left_point[1],
                    stitch_type=StitchType.STITCH,
                    thread_color=region.color
                ))
                stitches.append(Stitch(
                    x=right_point[0], y=right_point[1],
                    stitch_type=StitchType.STITCH,
                    thread_color=region.color
                ))
                
                direction *= -1  # Alternate direction
        
        return stitches
    
    async def _generate_running_stitches(
        self, 
        region: ProcessingRegion, 
        parameters: StitchParameters,
        fabric: FabricPreset
    ) -> List[Stitch]:
        """Generate running/bean stitches"""
        
        points = region.boundary
        stitch_length = min(fabric.max_stitch_length, parameters.stitch_length)
        
        stitches = []
        for i in range(len(points)):
            current = points[i]
            next_point = points[(i + 1) % len(points)]
            
            # Calculate intermediate points
            distance = np.linalg.norm(np.array(next_point) - np.array(current))
            if distance > stitch_length:
                steps = int(distance / stitch_length)
                for step in range(steps):
                    t = step / steps
                    x = current[0] + t * (next_point[0] - current[0])
                    y = current[1] + t * (next_point[1] - current[1])
                    stitches.append(Stitch(
                        x=x, y=y,
                        stitch_type=StitchType.STITCH,
                        thread_color=region.color
                    ))
            else:
                stitches.append(Stitch(
                    x=current[0], y=current[1],
                    stitch_type=StitchType.STITCH,
                    thread_color=region.color
                ))
        
        return stitches
    
    async def _generate_outline_stitches(
        self, 
        region: ProcessingRegion, 
        parameters: StitchParameters,
        fabric: FabricPreset
    ) -> List[Stitch]:
        """Generate outline stitches"""
        
        # Similar to running stitches but follows exact boundary
        return await self._generate_running_stitches(region, parameters, fabric)
    
    def _generate_linear_fill(self, contour: np.ndarray, angle: float, density: float) -> List[List[Tuple[int, int]]]:
        """Generate linear fill lines"""
        
        # Get bounding box
        x, y, w, h = cv2.boundingRect(contour)
        
        # Calculate line spacing
        spacing = 1.0 / density  # mm per line
        spacing_pixels = spacing * 3.78  # Convert to pixels (96 DPI)
        
        fill_lines = []
        
        # Generate parallel lines
        for offset in np.arange(0, max(w, h), spacing_pixels):
            # Create line at angle
            line_start = (x + offset * np.cos(angle), y + offset * np.sin(angle))
            line_end = (line_start[0] + h * np.sin(angle), line_start[1] + w * np.cos(angle))
            
            # Find intersections with contour
            intersections = self._line_contour_intersections(line_start, line_end, contour)
            
            if len(intersections) >= 2:
                # Create fill segments
                for i in range(0, len(intersections), 2):
                    if i + 1 < len(intersections):
                        fill_lines.append([intersections[i], intersections[i + 1]])
        
        return fill_lines
    
    def _generate_zigzag_fill(self, contour: np.ndarray, angle: float, density: float) -> List[List[Tuple[int, int]]]:
        """Generate zigzag fill pattern"""
        
        linear_lines = self._generate_linear_fill(contour, angle, density)
        zigzag_lines = []
        
        # Connect alternate lines to create zigzag
        for i in range(0, len(linear_lines) - 1, 2):
            if i + 1 < len(linear_lines):
                # Connect end of first line to start of second line
                combined_line = linear_lines[i] + linear_lines[i + 1][::-1]
                zigzag_lines.append(combined_line)
        
        return zigzag_lines
    
    def _generate_crosshatch_fill(self, contour: np.ndarray, angle: float, density: float) -> List[List[Tuple[int, int]]]:
        """Generate crosshatch fill pattern"""
        
        # Generate fills at two angles
        fill1 = self._generate_linear_fill(contour, angle, density * 1.4)
        fill2 = self._generate_linear_fill(contour, angle + np.pi/2, density * 1.4)
        
        return fill1 + fill2
    
    def _generate_underlay(self, contour: np.ndarray, fabric: FabricPreset) -> List[Stitch]:
        """Generate underlay stitches for stability"""
        
        underlay_stitches = []
        
        # Simple edge running underlay
        contour_points = contour.reshape(-1, 2)
        
        # Reduce density for underlay
        step = max(1, int(len(contour_points) / (fabric.underlay_density * 10)))
        
        for i in range(0, len(contour_points), step):
            point = contour_points[i]
            stitch_type = StitchType.MOVE if i == 0 else StitchType.STITCH
            underlay_stitches.append(Stitch(
                x=point[0], y=point[1],
                stitch_type=stitch_type,
                thread_color="#CCCCCC"  # Light gray for underlay
            ))
        
        return underlay_stitches
    
    def _apply_fabric_optimizations(self, stitches: List[Stitch], fabric: FabricPreset) -> List[Stitch]:
        """Apply fabric-specific optimizations"""
        
        optimized_stitches = []
        
        for stitch in stitches:
            # Apply pull compensation
            compensated_x = stitch.x * (1 + fabric.pull_compensation)
            compensated_y = stitch.y * (1 + fabric.pull_compensation)
            
            # Ensure stitch length limits
            if len(optimized_stitches) > 0:
                prev_stitch = optimized_stitches[-1]
                distance = np.sqrt((compensated_x - prev_stitch.x)**2 + (compensated_y - prev_stitch.y)**2)
                
                # Split long stitches
                if distance > fabric.max_stitch_length:
                    steps = int(np.ceil(distance / fabric.max_stitch_length))
                    for step in range(1, steps + 1):
                        t = step / steps
                        intermediate_x = prev_stitch.x + t * (compensated_x - prev_stitch.x)
                        intermediate_y = prev_stitch.y + t * (compensated_y - prev_stitch.y)
                        
                        optimized_stitches.append(Stitch(
                            x=intermediate_x, y=intermediate_y,
                            stitch_type=stitch.stitch_type,
                            thread_color=stitch.thread_color
                        ))
                    continue
                
                # Skip very short stitches
                if distance < fabric.min_stitch_length:
                    continue
            
            optimized_stitches.append(Stitch(
                x=compensated_x, y=compensated_y,
                stitch_type=stitch.stitch_type,
                thread_color=stitch.thread_color
            ))
        
        return optimized_stitches
    
    def _line_contour_intersections(self, line_start: Tuple[float, float], line_end: Tuple[float, float], contour: np.ndarray) -> List[Tuple[int, int]]:
        """Find intersections between line and contour"""
        
        intersections = []
        
        # Simplified intersection detection
        # In production, use more robust algorithm
        x1, y1 = line_start
        x2, y2 = line_end
        
        contour_points = contour.reshape(-1, 2)
        
        for i in range(len(contour_points)):
            p1 = contour_points[i]
            p2 = contour_points[(i + 1) % len(contour_points)]
            
            # Check line segment intersection
            intersection = self._line_segment_intersection(
                (x1, y1), (x2, y2), tuple(p1), tuple(p2)
            )
            if intersection:
                intersections.append(intersection)
        
        # Sort intersections along the line
        intersections.sort(key=lambda p: (p[0] - x1)**2 + (p[1] - y1)**2)
        
        return intersections
    
    def _line_segment_intersection(self, p1: Tuple[float, float], p2: Tuple[float, float], p3: Tuple[float, float], p4: Tuple[float, float]) -> Optional[Tuple[int, int]]:
        """Find intersection point between two line segments"""
        
        x1, y1 = p1
        x2, y2 = p2
        x3, y3 = p3
        x4, y4 = p4
        
        denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
        if abs(denom) < 1e-6:
            return None
        
        t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom
        u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom
        
        if 0 <= t <= 1 and 0 <= u <= 1:
            x = x1 + t * (x2 - x1)
            y = y1 + t * (y2 - y1)
            return (int(x), int(y))
        
        return None
    
    def _find_centerline(self, contour: np.ndarray) -> List[Tuple[int, int]]:
        """Find centerline for satin columns (simplified)"""
        
        # Simplified: use medial axis
        contour_points = contour.reshape(-1, 2)
        
        # For now, return simplified centerline
        # In production, implement proper medial axis algorithm
        x, y, w, h = cv2.boundingRect(contour)
        centerline = []
        
        for i in range(10):  # 10 points along centerline
            t = i / 9
            cx = x + w/2
            cy = y + t * h
            centerline.append((int(cx), int(cy)))
        
        return centerline
    
    def _find_rail_lines(self, contour: np.ndarray, centerline: List[Tuple[int, int]]) -> Tuple[List[Tuple[int, int]], List[Tuple[int, int]]]:
        """Find rail lines for satin columns"""
        
        # Simplified implementation
        left_rail = []
        right_rail = []
        
        for point in centerline:
            # Find perpendicular intersections with contour
            left_rail.append((point[0] - 5, point[1]))
            right_rail.append((point[0] + 5, point[1]))
        
        return left_rail, right_rail
    
    def _get_satin_endpoints(self, center_point: Tuple[int, int], rail_lines: Tuple[List[Tuple[int, int]], List[Tuple[int, int]]], direction: int) -> Tuple[Tuple[int, int], Tuple[int, int]]:
        """Get endpoints for satin stitch"""
        
        left_rail, right_rail = rail_lines
        
        # Find closest points on rails
        center_idx = len(left_rail) // 2  # Simplified
        
        if direction > 0:
            return left_rail[center_idx], right_rail[center_idx]
        else:
            return right_rail[center_idx], left_rail[center_idx]
    
    def _estimate_embroidery_time(self, total_stitches: int) -> float:
        """Estimate embroidery time in minutes"""
        
        # Typical commercial machine speed: 800-1000 stitches per minute
        stitches_per_minute = 900
        
        # Add time for thread changes, trimming, etc.
        base_time = total_stitches / stitches_per_minute
        overhead_time = base_time * 0.2  # 20% overhead
        
        return base_time + overhead_time
    
    def _calculate_design_extent(self, layers: List[StitchLayer]) -> Dict[str, float]:
        """Calculate design bounding box"""
        
        all_x = []
        all_y = []
        
        for layer in layers:
            for stitch in layer.stitches:
                all_x.append(stitch.x)
                all_y.append(stitch.y)
        
        if not all_x:
            return {"width": 0, "height": 0, "min_x": 0, "min_y": 0, "max_x": 0, "max_y": 0}
        
        min_x, max_x = min(all_x), max(all_x)
        min_y, max_y = min(all_y), max(all_y)
        
        return {
            "width": max_x - min_x,
            "height": max_y - min_y,
            "min_x": min_x,
            "min_y": min_y,
            "max_x": max_x,
            "max_y": max_y,
        }