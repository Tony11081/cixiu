import cv2
import numpy as np
from sklearn.cluster import KMeans
from typing import List, Dict, Any, Tuple
import structlog
from PIL import Image
import io
import requests

logger = structlog.get_logger()

class ImageProcessor:
    """OpenCV-based image processing implementation"""
    
    def __init__(self):
        self.max_image_size = (4000, 4000)  # 4K limit
        self.supported_formats = ['JPEG', 'PNG', 'GIF', 'BMP']
    
    async def analyze_image(
        self, 
        image_url: str, 
        fabric_preset: str = None,
        constraints: Dict[str, Any] = None
    ) -> Dict[str, Any]:
        """Analyze image and provide recommendations"""
        
        # Download and load image
        image = await self._load_image_from_url(image_url)
        if image is None:
            raise ValueError("Failed to load image")
        
        # Calculate complexity metrics
        complexity = self._calculate_complexity(image)
        
        # Analyze colors
        dominant_colors = self._extract_dominant_colors(image)
        recommended_colors = min(len(dominant_colors), 8)
        
        # Calculate optimal size based on detail density
        height, width = image.shape[:2]
        aspect_ratio = width / height
        
        if complexity > 80:  # High complexity
            max_width = min(150, width // 4)
        elif complexity > 50:  # Medium complexity  
            max_width = min(200, width // 3)
        else:  # Low complexity
            max_width = min(250, width // 2)
            
        recommended_height = int(max_width / aspect_ratio)
        
        # Assess quality prediction
        quality_prediction = self._predict_quality(image, complexity)
        
        # Generate risks and optimizations
        risks = self._identify_risks(image, complexity)
        optimizations = self._suggest_optimizations(image, complexity)
        
        # Fabric compatibility (simplified scoring)
        fabric_compatibility = {
            'cotton': max(60, 100 - complexity // 2),
            'knit': max(40, 90 - complexity),
            'hoodie': max(50, 85 - complexity),
            'canvas': max(70, 100 - complexity // 3),
            'terry': max(30, 70 - complexity),
            'leather': max(60, 95 - complexity // 4),
            'denim': max(65, 95 - complexity // 3),
            'silk': max(35, 80 - complexity),
        }
        
        return {
            'complexity': int(complexity),
            'recommended_colors': recommended_colors,
            'recommended_size': {
                'width': max_width,
                'height': recommended_height
            },
            'recommended_stitch_types': self._recommend_stitch_types(complexity),
            'quality_prediction': int(quality_prediction),
            'risks': risks,
            'optimizations': optimizations,
            'fabric_compatibility': fabric_compatibility
        }
    
    async def process_image(
        self,
        image_url: str,
        parameters: Dict[str, Any],
        output_size: Dict[str, int],
        color_count: int,
        remove_background: bool = False
    ) -> Dict[str, Any]:
        """Process image with specified parameters"""
        
        start_time = cv2.getTickCount()
        
        # Load image
        image = await self._load_image_from_url(image_url)
        if image is None:
            raise ValueError("Failed to load image")
        
        processed_image = image.copy()
        
        # Remove background if requested
        if remove_background:
            processed_image = self._remove_background(processed_image)
        
        # Resize to target dimensions
        target_width = self._mm_to_pixels(output_size['width'])
        target_height = self._mm_to_pixels(output_size['height'])
        processed_image = self._resize_image(processed_image, target_width, target_height)
        
        # Color quantization
        quantized_image, colors = self._quantize_colors(processed_image, color_count)
        
        # Extract regions/contours
        regions = self._extract_regions(quantized_image, colors)
        
        # Calculate processing time
        processing_time = (cv2.getTickCount() - start_time) / cv2.getTickFrequency()
        
        # Save processed image (in real implementation, upload to S3)
        processed_url = f"processed_{hash(image_url)}.png"
        
        return {
            'processed_image_url': processed_url,
            'width': target_width,
            'height': target_height,
            'color_count': len(colors),
            'colors': colors,
            'regions': regions,
            'processing_time': processing_time
        }
    
    async def _load_image_from_url(self, url: str) -> np.ndarray:
        """Load image from URL"""
        try:
            response = requests.get(url, timeout=30)
            response.raise_for_status()
            
            image = Image.open(io.BytesIO(response.content))
            
            # Convert to RGB if necessary
            if image.mode != 'RGB':
                image = image.convert('RGB')
            
            # Convert PIL to OpenCV format
            opencv_image = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
            
            # Validate size limits
            height, width = opencv_image.shape[:2]
            if width > self.max_image_size[0] or height > self.max_image_size[1]:
                # Resize to fit within limits
                scale = min(
                    self.max_image_size[0] / width,
                    self.max_image_size[1] / height
                )
                new_width = int(width * scale)
                new_height = int(height * scale)
                opencv_image = cv2.resize(opencv_image, (new_width, new_height))
            
            return opencv_image
            
        except Exception as e:
            logger.error("Failed to load image", url=url, error=str(e))
            return None
    
    def _calculate_complexity(self, image: np.ndarray) -> float:
        """Calculate image complexity score (0-100)"""
        
        # Convert to grayscale for analysis
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Edge density
        edges = cv2.Canny(gray, 50, 150)
        edge_density = np.count_nonzero(edges) / edges.size
        
        # Texture analysis using Local Binary Pattern
        from skimage.feature import local_binary_pattern
        lbp = local_binary_pattern(gray, P=8, R=1, method='uniform')
        texture_variance = np.var(lbp)
        
        # Color variance
        color_variance = np.var(image)
        
        # Combine metrics
        complexity = (
            edge_density * 40 +
            min(texture_variance / 10, 30) +
            min(color_variance / 1000, 30)
        )
        
        return min(max(complexity, 0), 100)
    
    def _extract_dominant_colors(self, image: np.ndarray, max_colors: int = 12) -> List[str]:
        """Extract dominant colors using K-means clustering"""
        
        # Reshape image for clustering
        data = image.reshape((-1, 3))
        data = np.float32(data)
        
        # Use K-means to find dominant colors
        criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
        k = min(max_colors, 8)  # Start with reasonable number
        
        _, labels, centers = cv2.kmeans(data, k, None, criteria, 10, cv2.KMEANS_RANDOM_CENTERS)
        
        # Convert centers to hex colors
        colors = []
        for center in centers:
            color = center.astype(int)
            hex_color = f"#{color[2]:02x}{color[1]:02x}{color[0]:02x}"  # BGR to RGB
            colors.append(hex_color)
        
        return colors
    
    def _remove_background(self, image: np.ndarray) -> np.ndarray:
        """Remove background using GrabCut algorithm"""
        
        height, width = image.shape[:2]
        
        # Create initial mask
        mask = np.zeros((height, width), np.uint8)
        
        # Define rectangle around the main subject (simplified heuristic)
        border = min(width, height) // 10
        rect = (border, border, width - 2*border, height - 2*border)
        
        # Initialize background and foreground models
        bgd_model = np.zeros((1, 65), np.float64)
        fgd_model = np.zeros((1, 65), np.float64)
        
        # Apply GrabCut
        cv2.grabCut(image, mask, rect, bgd_model, fgd_model, 5, cv2.GC_INIT_WITH_RECT)
        
        # Create final mask
        mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
        
        # Apply mask
        result = image * mask2[:, :, np.newaxis]
        
        return result
    
    def _resize_image(self, image: np.ndarray, target_width: int, target_height: int) -> np.ndarray:
        """Resize image maintaining aspect ratio"""
        
        height, width = image.shape[:2]
        
        # Calculate scaling to fit target size while maintaining aspect ratio
        scale = min(target_width / width, target_height / height)
        
        new_width = int(width * scale)
        new_height = int(height * scale)
        
        resized = cv2.resize(image, (new_width, new_height), interpolation=cv2.INTER_LANCZOS4)
        
        return resized
    
    def _quantize_colors(self, image: np.ndarray, k: int) -> Tuple[np.ndarray, List[str]]:
        """Quantize image colors using K-means"""
        
        data = image.reshape((-1, 3))
        data = np.float32(data)
        
        criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
        _, labels, centers = cv2.kmeans(data, k, None, criteria, 10, cv2.KMEANS_RANDOM_CENTERS)
        
        # Convert back to uint8
        centers = np.uint8(centers)
        quantized_data = centers[labels.flatten()]
        quantized_image = quantized_data.reshape(image.shape)
        
        # Extract color palette
        colors = []
        for center in centers:
            hex_color = f"#{center[2]:02x}{center[1]:02x}{center[0]:02x}"
            colors.append(hex_color)
        
        return quantized_image, colors
    
    def _extract_regions(self, image: np.ndarray, colors: List[str]) -> List[Dict[str, Any]]:
        """Extract regions for each color"""
        
        regions = []
        
        for i, color in enumerate(colors):
            # Convert hex to BGR
            hex_color = color.lstrip('#')
            rgb = tuple(int(hex_color[j:j+2], 16) for j in (0, 2, 4))
            bgr = (rgb[2], rgb[1], rgb[0])
            
            # Create mask for this color
            mask = cv2.inRange(image, np.array(bgr) - 10, np.array(bgr) + 10)
            
            # Find contours
            contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            
            if contours:
                # Find largest contour for this color
                largest_contour = max(contours, key=cv2.contourArea)
                area = cv2.contourArea(largest_contour)
                
                if area > 100:  # Minimum area threshold
                    x, y, w, h = cv2.boundingRect(largest_contour)
                    
                    # Simplify contour
                    epsilon = 0.02 * cv2.arcLength(largest_contour, True)
                    simplified_contour = cv2.approxPolyDP(largest_contour, epsilon, True)
                    
                    # Convert contour to point list
                    points = [[int(pt[0][0]), int(pt[0][1])] for pt in simplified_contour]
                    
                    # Determine recommended stitch type based on area and aspect ratio
                    aspect_ratio = w / h if h > 0 else 1
                    if area < 500:
                        stitch_type = "run"
                    elif aspect_ratio > 4 or (aspect_ratio > 2 and w < 20):
                        stitch_type = "satin"
                    else:
                        stitch_type = "fill"
                    
                    regions.append({
                        'color': color,
                        'bounds': {'x': x, 'y': y, 'width': w, 'height': h},
                        'area': float(area),
                        'complexity': len(simplified_contour) / 10.0,
                        'contours': [points],
                        'recommended_stitch': stitch_type
                    })
        
        return regions
    
    def _predict_quality(self, image: np.ndarray, complexity: float) -> float:
        """Predict embroidery quality score"""
        
        # Base quality decreases with complexity
        quality = 100 - (complexity * 0.3)
        
        # Adjust based on image characteristics
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Sharpness metric
        laplacian = cv2.Laplacian(gray, cv2.CV_64F)
        sharpness = laplacian.var()
        
        if sharpness < 100:
            quality -= 10  # Blurry image penalty
        elif sharpness > 500:
            quality += 5   # Sharp image bonus
        
        # Contrast metric
        contrast = gray.std()
        if contrast < 30:
            quality -= 15  # Low contrast penalty
        
        return max(min(quality, 100), 0)
    
    def _identify_risks(self, image: np.ndarray, complexity: float) -> List[str]:
        """Identify potential processing risks"""
        
        risks = []
        
        if complexity > 80:
            risks.append("High complexity design may require simplification")
        
        if complexity > 90:
            risks.append("Extremely complex design may cause thread breaks")
        
        # Check image size
        height, width = image.shape[:2]
        if width > 3000 or height > 3000:
            risks.append("Large image may result in excessive stitch count")
        
        # Check contrast
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        if gray.std() < 30:
            risks.append("Low contrast may affect color separation")
        
        return risks
    
    def _suggest_optimizations(self, image: np.ndarray, complexity: float) -> List[str]:
        """Suggest processing optimizations"""
        
        optimizations = []
        
        if complexity > 70:
            optimizations.append("Consider reducing color count for better results")
        
        if complexity > 60:
            optimizations.append("Enable underlay for better stability")
        
        height, width = image.shape[:2]
        if min(width, height) < 500:
            optimizations.append("Consider increasing design size for better detail")
        
        optimizations.append("Test on sample fabric before full production")
        
        return optimizations
    
    def _recommend_stitch_types(self, complexity: float) -> List[str]:
        """Recommend appropriate stitch types"""
        
        types = ["run"]  # Always include run stitch
        
        if complexity < 70:
            types.append("satin")
        
        if complexity < 50:
            types.append("fill")
        
        return types
    
    def _mm_to_pixels(self, mm: float, dpi: int = 300) -> int:
        """Convert millimeters to pixels at given DPI"""
        return int((mm * dpi) / 25.4)