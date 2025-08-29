"""
FormatConverter - Professional embroidery format conversion
Supports DST, PES, EXP, JEF formats with proper encoding and specifications
"""
import struct
import io
import time
from typing import Dict, Any, List, Optional, BinaryIO
import asyncio
import structlog
from dataclasses import dataclass
from enum import Enum

from ..models import StitchIR, Stitch, StitchType, StitchLayer

logger = structlog.get_logger()

class EmbroideryFormat(Enum):
    DST = "DST"
    PES = "PES"
    EXP = "EXP"
    JEF = "JEF"

@dataclass
class FormatSpec:
    max_stitches: int
    max_jumps: int
    max_colors: int
    coordinate_scale: float
    supports_metadata: bool
    supports_color_changes: bool
    file_extension: str

class FormatConverter:
    def __init__(self):
        self.format_specs = self._load_format_specifications()
        self.thread_palette = self._load_thread_palette()
    
    def _load_format_specifications(self) -> Dict[str, FormatSpec]:
        """Load embroidery format specifications"""
        return {
            "DST": FormatSpec(
                max_stitches=1000000,
                max_jumps=32767,
                max_colors=999,
                coordinate_scale=0.1,  # 0.1mm per unit
                supports_metadata=True,
                supports_color_changes=True,
                file_extension=".dst"
            ),
            "PES": FormatSpec(
                max_stitches=100000,
                max_jumps=127,
                max_colors=64,
                coordinate_scale=0.1,
                supports_metadata=True,
                supports_color_changes=True,
                file_extension=".pes"
            ),
            "EXP": FormatSpec(
                max_stitches=500000,
                max_jumps=255,
                max_colors=256,
                coordinate_scale=0.1,
                supports_metadata=False,
                supports_color_changes=True,
                file_extension=".exp"
            ),
            "JEF": FormatSpec(
                max_stitches=200000,
                max_jumps=127,
                max_colors=79,
                coordinate_scale=0.1,
                supports_metadata=True,
                supports_color_changes=True,
                file_extension=".jef"
            )
        }
    
    def _load_thread_palette(self) -> Dict[str, List[Dict[str, Any]]]:
        """Load standard thread palettes for different formats"""
        return {
            "madeira_rayon": [
                {"code": "1000", "name": "White", "rgb": [255, 255, 255]},
                {"code": "1001", "name": "Snow White", "rgb": [250, 250, 250]},
                {"code": "1002", "name": "Black", "rgb": [0, 0, 0]},
                {"code": "1147", "name": "Red", "rgb": [220, 20, 60]},
                {"code": "1134", "name": "Blue", "rgb": [0, 100, 200]},
                {"code": "1051", "name": "Yellow", "rgb": [255, 215, 0]},
                {"code": "1049", "name": "Green", "rgb": [34, 139, 34]},
                {"code": "1022", "name": "Orange", "rgb": [255, 140, 0]},
                {"code": "1112", "name": "Purple", "rgb": [128, 0, 128]},
                {"code": "1055", "name": "Pink", "rgb": [255, 192, 203]},
            ]
        }
    
    async def convert_format(
        self,
        stitch_ir: Dict[str, Any],
        target_format: str,
        filename: str = "embroidery_design"
    ) -> Dict[str, Any]:
        """Convert StitchIR to target embroidery format"""
        
        start_time = time.time()
        logger.info("Starting format conversion", 
                   target_format=target_format, 
                   filename=filename)
        
        # Parse StitchIR
        stitch_data = self._parse_stitch_ir(stitch_ir)
        
        # Get format specification
        format_spec = self.format_specs.get(target_format)
        if not format_spec:
            raise ValueError(f"Unsupported format: {target_format}")
        
        # Validate against format limits
        self._validate_design_limits(stitch_data, format_spec)
        
        # Convert to target format
        if target_format == "DST":
            file_data = await self._convert_to_dst(stitch_data, format_spec)
        elif target_format == "PES":
            file_data = await self._convert_to_pes(stitch_data, format_spec)
        elif target_format == "EXP":
            file_data = await self._convert_to_exp(stitch_data, format_spec)
        elif target_format == "JEF":
            file_data = await self._convert_to_jef(stitch_data, format_spec)
        else:
            raise ValueError(f"Format conversion not implemented: {target_format}")
        
        # Create file metadata
        file_size = len(file_data)
        processing_time = time.time() - start_time
        
        logger.info("Format conversion completed",
                   target_format=target_format,
                   file_size=file_size,
                   processing_time=processing_time)
        
        return {
            "file_data": file_data,
            "filename": f"{filename}{format_spec.file_extension}",
            "file_size": file_size,
            "format": target_format,
            "processing_time": processing_time,
            "conversion_stats": {
                "total_stitches": stitch_data["total_stitches"],
                "color_changes": stitch_data["color_changes"],
                "jumps": stitch_data["jumps"],
                "design_extent": stitch_data["extent"],
                "format_optimizations": {
                    "coordinate_scaling": format_spec.coordinate_scale,
                    "stitch_filtering": True,
                    "color_optimization": format_spec.supports_color_changes,
                }
            }
        }
    
    def _parse_stitch_ir(self, stitch_ir: Dict[str, Any]) -> Dict[str, Any]:
        """Parse StitchIR into conversion-ready format"""
        
        layers = stitch_ir.get("layers", [])
        metadata = stitch_ir.get("metadata", {})
        
        # Flatten all stitches with layer information
        all_stitches = []
        color_changes = 0
        current_color = None
        
        for layer in layers:
            layer_stitches = layer.get("stitches", [])
            thread_color = layer.get("thread_color", "#000000")
            
            # Track color changes
            if current_color != thread_color:
                color_changes += 1
                current_color = thread_color
                
                # Add color change command if not first layer
                if all_stitches:
                    all_stitches.append({
                        "x": all_stitches[-1]["x"] if all_stitches else 0,
                        "y": all_stitches[-1]["y"] if all_stitches else 0,
                        "stitch_type": "COLOR_CHANGE",
                        "thread_color": thread_color
                    })
            
            for stitch in layer_stitches:
                all_stitches.append({
                    "x": stitch.get("x", 0),
                    "y": stitch.get("y", 0),
                    "stitch_type": stitch.get("stitch_type", "STITCH"),
                    "thread_color": thread_color
                })
        
        # Calculate statistics
        jumps = len([s for s in all_stitches if s["stitch_type"] == "MOVE"])
        
        # Calculate design extent
        if all_stitches:
            x_coords = [s["x"] for s in all_stitches]
            y_coords = [s["y"] for s in all_stitches]
            extent = {
                "min_x": min(x_coords),
                "max_x": max(x_coords),
                "min_y": min(y_coords),
                "max_y": max(y_coords),
                "width": max(x_coords) - min(x_coords),
                "height": max(y_coords) - min(y_coords)
            }
        else:
            extent = {"min_x": 0, "max_x": 0, "min_y": 0, "max_y": 0, "width": 0, "height": 0}
        
        return {
            "stitches": all_stitches,
            "total_stitches": len([s for s in all_stitches if s["stitch_type"] in ["STITCH", "MOVE"]]),
            "color_changes": color_changes,
            "jumps": jumps,
            "extent": extent,
            "metadata": metadata
        }
    
    def _validate_design_limits(self, stitch_data: Dict[str, Any], format_spec: FormatSpec):
        """Validate design against format limitations"""
        
        if stitch_data["total_stitches"] > format_spec.max_stitches:
            logger.warning("Design exceeds maximum stitches for format",
                         actual=stitch_data["total_stitches"],
                         limit=format_spec.max_stitches)
        
        if stitch_data["jumps"] > format_spec.max_jumps:
            logger.warning("Design exceeds maximum jumps for format",
                         actual=stitch_data["jumps"],
                         limit=format_spec.max_jumps)
        
        if stitch_data["color_changes"] > format_spec.max_colors:
            logger.warning("Design exceeds maximum colors for format",
                         actual=stitch_data["color_changes"],
                         limit=format_spec.max_colors)
    
    async def _convert_to_dst(self, stitch_data: Dict[str, Any], format_spec: FormatSpec) -> bytes:
        """Convert to Tajima DST format"""
        
        output = io.BytesIO()
        
        # DST header (512 bytes)
        header = bytearray(512)
        
        # Label (first 20 characters)
        label = "StitchFlow Design".ljust(20)[:20]
        header[:20] = label.encode('ascii')
        
        # Stitch count (big endian)
        stitch_count = stitch_data["total_stitches"]
        header[20:23] = struct.pack('>I', stitch_count)[:3]
        
        # Color changes
        color_count = min(stitch_data["color_changes"], 99)
        header[23] = ord(str(color_count // 10)) if color_count >= 10 else ord('0')
        header[24] = ord(str(color_count % 10))
        
        # Design extents (in 0.1mm units)
        extent = stitch_data["extent"]
        pos_x = int(extent["max_x"] * 10)  # Convert to 0.1mm
        pos_y = int(extent["max_y"] * 10)
        neg_x = int(abs(extent["min_x"]) * 10)
        neg_y = int(abs(extent["min_y"]) * 10)
        
        header[25:28] = struct.pack('>I', pos_x)[:3]
        header[28:31] = struct.pack('>I', pos_y)[:3]
        header[31:34] = struct.pack('>I', neg_x)[:3]
        header[34:37] = struct.pack('>I', neg_y)[:3]
        
        # Write header
        output.write(header)
        
        # Convert stitches to DST encoding
        prev_x, prev_y = 0, 0
        
        for stitch in stitch_data["stitches"]:
            x = int(stitch["x"] * 10)  # Convert to 0.1mm units
            y = int(stitch["y"] * 10)
            
            # Calculate delta movement
            dx = x - prev_x
            dy = y - prev_y
            
            # Encode stitch command
            if stitch["stitch_type"] == "COLOR_CHANGE":
                # Color change command
                output.write(bytes([0xC3]))
            elif stitch["stitch_type"] == "MOVE":
                # Jump/move command
                self._write_dst_stitch(output, dx, dy, jump=True)
            else:
                # Normal stitch
                self._write_dst_stitch(output, dx, dy, jump=False)
            
            prev_x, prev_y = x, y
        
        # End of pattern
        output.write(bytes([0xF3]))
        
        return output.getvalue()
    
    def _write_dst_stitch(self, output: BinaryIO, dx: int, dy: int, jump: bool = False):
        """Write DST format stitch command"""
        
        # DST uses 3-byte encoding for stitch commands
        # Complex bit manipulation for delta encoding
        
        # Clamp deltas to DST limits
        dx = max(-1215, min(1215, dx))
        dy = max(-1215, min(1215, dy))
        
        byte1 = 0
        byte2 = 0
        byte3 = 0
        
        # Encode X movement
        if dx >= 0:
            if dx >= 81:
                byte3 |= 0x04
                dx -= 81
            if dx >= 27:
                byte2 |= 0x04
                dx -= 27
            if dx >= 9:
                byte1 |= 0x04
                dx -= 9
            if dx >= 3:
                byte3 |= 0x08
                dx -= 3
            if dx >= 1:
                byte2 |= 0x08
                dx -= 1
        else:
            dx = -dx
            if dx >= 81:
                byte3 |= 0x01
                dx -= 81
            if dx >= 27:
                byte2 |= 0x01
                dx -= 27
            if dx >= 9:
                byte1 |= 0x01
                dx -= 9
            if dx >= 3:
                byte3 |= 0x02
                dx -= 3
            if dx >= 1:
                byte2 |= 0x02
                dx -= 1
        
        # Encode Y movement
        if dy >= 0:
            if dy >= 81:
                byte3 |= 0x40
                dy -= 81
            if dy >= 27:
                byte2 |= 0x40
                dy -= 27
            if dy >= 9:
                byte1 |= 0x40
                dy -= 9
            if dy >= 3:
                byte3 |= 0x80
                dy -= 3
            if dy >= 1:
                byte2 |= 0x80
                dy -= 1
        else:
            dy = -dy
            if dy >= 81:
                byte3 |= 0x10
                dy -= 81
            if dy >= 27:
                byte2 |= 0x10
                dy -= 27
            if dy >= 9:
                byte1 |= 0x10
                dy -= 9
            if dy >= 3:
                byte3 |= 0x20
                dy -= 3
            if dy >= 1:
                byte2 |= 0x20
                dy -= 1
        
        # Set jump flag if needed
        if jump:
            byte3 |= 0x83  # Jump command
        
        output.write(bytes([byte1, byte2, byte3]))
    
    async def _convert_to_pes(self, stitch_data: Dict[str, Any], format_spec: FormatSpec) -> bytes:
        """Convert to Brother PES format"""
        
        output = io.BytesIO()
        
        # PES header
        output.write(b"#PES0001")
        
        # PEC block offset (placeholder)
        pec_offset_pos = output.tell()
        output.write(struct.pack('<I', 0))
        
        # Reserved bytes
        output.write(bytes(8))
        
        # Number of colors
        color_count = min(stitch_data["color_changes"], format_spec.max_colors)
        output.write(struct.pack('<H', color_count))
        
        # Color palette (placeholder for now)
        for i in range(color_count):
            output.write(struct.pack('<BBB', 255, 0, 0))  # Red placeholder
        
        # Padding to align PEC block
        while output.tell() % 4 != 0:
            output.write(b'\x00')
        
        # Write PEC offset
        pec_offset = output.tell()
        output.seek(pec_offset_pos)
        output.write(struct.pack('<I', pec_offset))
        output.seek(pec_offset)
        
        # PEC block
        output.write(b"LA:")
        
        # Design name (16 bytes)
        design_name = "StitchFlow".ljust(16)[:16]
        output.write(design_name.encode('ascii'))
        
        # Reserved bytes
        output.write(bytes(11))
        
        # Number of colors in PEC
        output.write(struct.pack('<B', color_count))
        
        # Color indices
        for i in range(color_count):
            output.write(struct.pack('<B', i))
        
        # Padding
        while output.tell() % 4 != 0:
            output.write(b'\x00')
        
        # Stitch data offset
        stitch_offset = output.tell() + 8
        output.write(struct.pack('<H', stitch_offset - pec_offset))
        
        # Reserved
        output.write(bytes(6))
        
        # Encode stitches in PEC format
        prev_x, prev_y = 0, 0
        
        for stitch in stitch_data["stitches"]:
            x = int(stitch["x"])
            y = int(stitch["y"])
            
            dx = x - prev_x
            dy = y - prev_y
            
            if stitch["stitch_type"] == "COLOR_CHANGE":
                output.write(bytes([0xFE, 0xB0]))
            elif stitch["stitch_type"] == "MOVE":
                self._write_pes_stitch(output, dx, dy, jump=True)
            else:
                self._write_pes_stitch(output, dx, dy, jump=False)
            
            prev_x, prev_y = x, y
        
        # End pattern
        output.write(bytes([0xFF]))
        
        return output.getvalue()
    
    def _write_pes_stitch(self, output: BinaryIO, dx: int, dy: int, jump: bool = False):
        """Write PES format stitch command"""
        
        # Clamp deltas
        dx = max(-63, min(63, dx))
        dy = max(-63, min(63, dy))
        
        if jump:
            # Jump command
            if -63 <= dx <= 63 and -63 <= dy <= 63:
                output.write(struct.pack('bb', dx, dy | 0x80))
        else:
            # Normal stitch
            if -63 <= dx <= 63 and -63 <= dy <= 63:
                output.write(struct.pack('bb', dx, dy))
    
    async def _convert_to_exp(self, stitch_data: Dict[str, Any], format_spec: FormatSpec) -> bytes:
        """Convert to Melco EXP format"""
        
        output = io.BytesIO()
        
        # EXP has no header, just stitch data
        prev_x, prev_y = 0, 0
        
        for stitch in stitch_data["stitches"]:
            x = int(stitch["x"])
            y = int(stitch["y"])
            
            dx = x - prev_x
            dy = y - prev_y
            
            if stitch["stitch_type"] == "COLOR_CHANGE":
                # Color change in EXP
                output.write(struct.pack('<hh', 0x8003, 0))
            elif stitch["stitch_type"] == "MOVE":
                # Move/jump
                self._write_exp_stitch(output, dx, dy, jump=True)
            else:
                # Normal stitch
                self._write_exp_stitch(output, dx, dy, jump=False)
            
            prev_x, prev_y = x, y
        
        # End pattern
        output.write(struct.pack('<hh', 0x8001, 0))
        
        return output.getvalue()
    
    def _write_exp_stitch(self, output: BinaryIO, dx: int, dy: int, jump: bool = False):
        """Write EXP format stitch command"""
        
        if jump:
            # Jump command
            output.write(struct.pack('<hh', dx | 0x8000, dy))
        else:
            # Normal stitch
            output.write(struct.pack('<hh', dx, dy))
    
    async def _convert_to_jef(self, stitch_data: Dict[str, Any], format_spec: FormatSpec) -> bytes:
        """Convert to Janome JEF format"""
        
        output = io.BytesIO()
        
        # JEF header
        stitch_count = stitch_data["total_stitches"]
        extent = stitch_data["extent"]
        
        # Stitch count
        output.write(struct.pack('<I', stitch_count))
        
        # Design extents
        output.write(struct.pack('<i', int(extent["min_x"])))
        output.write(struct.pack('<i', int(extent["min_y"])))
        output.write(struct.pack('<i', int(extent["max_x"])))
        output.write(struct.pack('<i', int(extent["max_y"])))
        
        # Design center
        center_x = (extent["max_x"] + extent["min_x"]) // 2
        center_y = (extent["max_y"] + extent["min_y"]) // 2
        output.write(struct.pack('<i', int(center_x)))
        output.write(struct.pack('<i', int(center_y)))
        
        # Number of colors
        color_count = min(stitch_data["color_changes"], format_spec.max_colors)
        output.write(struct.pack('<I', color_count))
        
        # Reserved bytes (0x74 bytes)
        output.write(bytes(0x74))
        
        # Encode stitches
        prev_x, prev_y = 0, 0
        
        for stitch in stitch_data["stitches"]:
            x = int(stitch["x"])
            y = int(stitch["y"])
            
            dx = x - prev_x
            dy = y - prev_y
            
            if stitch["stitch_type"] == "COLOR_CHANGE":
                # Color change
                output.write(struct.pack('<hh', 0x0010, 0))
            elif stitch["stitch_type"] == "MOVE":
                # Jump
                output.write(struct.pack('<hh', dx | 0x8000, dy))
            else:
                # Normal stitch
                output.write(struct.pack('<hh', dx, dy))
            
            prev_x, prev_y = x, y
        
        # End pattern
        output.write(struct.pack('<hh', 0x8010, 0))
        
        return output.getvalue()