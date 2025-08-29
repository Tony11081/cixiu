from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import structlog
import time
from prometheus_client import Counter, Histogram, Gauge, generate_latest, CONTENT_TYPE_LATEST
from fastapi.responses import Response

from .models import *
from .core.image_processor import ImageProcessor
from .core.stitch_generator import StitchGenerator
from .core.format_converter import FormatConverter

# Configure structured logging
structlog.configure(
    processors=[
        structlog.stdlib.filter_by_level,
        structlog.stdlib.add_logger_name,
        structlog.stdlib.add_log_level,
        structlog.stdlib.PositionalArgumentsFormatter(),
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
        structlog.processors.JSONRenderer()
    ],
    context_class=dict,
    logger_factory=structlog.stdlib.LoggerFactory(),
    cache_logger_on_first_use=True,
)

logger = structlog.get_logger()

# Prometheus metrics
REQUEST_COUNT = Counter('stitchflow_requests_total', 'Total requests', ['method', 'endpoint', 'status'])
REQUEST_DURATION = Histogram('stitchflow_request_duration_seconds', 'Request duration', ['method', 'endpoint'])
PROCESSING_TIME = Histogram('stitchflow_processing_duration_seconds', 'Processing time', ['operation'])
ACTIVE_JOBS = Gauge('stitchflow_active_jobs', 'Currently active processing jobs')
MEMORY_USAGE = Gauge('stitchflow_memory_usage_bytes', 'Memory usage in bytes')

# Global components
image_processor = ImageProcessor()
stitch_generator = StitchGenerator()
format_converter = FormatConverter()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting StitchFlow Python Processor")
    yield
    # Shutdown
    logger.info("Shutting down StitchFlow Python Processor")

app = FastAPI(
    title="StitchFlow Python Processor",
    description="AI-powered embroidery processing service with OpenCV and professional stitch generation",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Metrics middleware
@app.middleware("http")
async def metrics_middleware(request, call_next):
    start_time = time.time()
    
    response = await call_next(request)
    
    # Record metrics
    duration = time.time() - start_time
    REQUEST_COUNT.labels(
        method=request.method,
        endpoint=request.url.path,
        status=response.status_code
    ).inc()
    REQUEST_DURATION.labels(
        method=request.method,
        endpoint=request.url.path
    ).observe(duration)
    
    return response

@app.get("/health", response_model=HealthCheckResponse)
async def health_check():
    """Health check endpoint with dependency status"""
    
    import psutil
    import sys
    
    # Check system resources
    memory_info = psutil.virtual_memory()
    MEMORY_USAGE.set(memory_info.used)
    
    # Check dependencies
    dependencies = {}
    
    try:
        import cv2
        dependencies["opencv"] = f"healthy (v{cv2.__version__})"
    except ImportError:
        dependencies["opencv"] = "unhealthy (not installed)"
    
    try:
        import numpy as np
        dependencies["numpy"] = f"healthy (v{np.__version__})"
    except ImportError:
        dependencies["numpy"] = "unhealthy (not installed)"
    
    try:
        import sklearn
        dependencies["sklearn"] = f"healthy (v{sklearn.__version__})"
    except ImportError:
        dependencies["sklearn"] = "unhealthy (not installed)"
    
    # Overall status
    status = "healthy" if all("healthy" in status for status in dependencies.values()) else "unhealthy"
    
    return HealthCheckResponse(
        status=status,
        version="1.0.0",
        uptime=time.time() - app.state.start_time if hasattr(app.state, 'start_time') else 0,
        dependencies=dependencies,
        system_info={
            "memory_usage_percent": memory_info.percent,
            "cpu_count": psutil.cpu_count(),
            "python_version": sys.version,
            "platform": sys.platform,
        }
    )

@app.get("/metrics")
async def get_metrics():
    """Prometheus metrics endpoint"""
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)

@app.post("/api/v1/analyze-image", response_model=ImageAnalysisResponse)
async def analyze_image(request: ImageAnalysisRequest, background_tasks: BackgroundTasks):
    """Analyze image and provide embroidery conversion recommendations"""
    
    with PROCESSING_TIME.labels(operation="analyze_image").time():
        ACTIVE_JOBS.inc()
        
        try:
            logger.info("Starting image analysis", image_url=request.image_url)
            
            result = await image_processor.analyze_image(
                image_url=request.image_url,
                fabric_preset=request.fabric_preset,
                constraints=request.constraints
            )
            
            logger.info("Image analysis completed", 
                       complexity=result['complexity'],
                       recommended_colors=result['recommended_colors'])
            
            return ImageAnalysisResponse(**result)
            
        except Exception as e:
            logger.error("Image analysis failed", error=str(e))
            raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
        
        finally:
            ACTIVE_JOBS.dec()

@app.post("/api/v1/process-image", response_model=ProcessImageResponse)
async def process_image(request: ProcessImageRequest):
    """Process image with specified parameters"""
    
    with PROCESSING_TIME.labels(operation="process_image").time():
        ACTIVE_JOBS.inc()
        
        try:
            logger.info("Starting image processing", 
                       image_url=request.image_url,
                       color_count=request.color_count,
                       output_size=request.output_size)
            
            result = await image_processor.process_image(
                image_url=request.image_url,
                parameters=request.parameters,
                output_size=request.output_size,
                color_count=request.color_count,
                remove_background=request.remove_background
            )
            
            logger.info("Image processing completed",
                       regions_count=len(result['regions']),
                       processing_time=result['processing_time'])
            
            return ProcessImageResponse(**result)
            
        except Exception as e:
            logger.error("Image processing failed", error=str(e))
            raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")
        
        finally:
            ACTIVE_JOBS.dec()

@app.post("/api/v1/generate-stitches", response_model=GenerateStitchesResponse)
async def generate_stitches(request: GenerateStitchesRequest):
    """Generate embroidery stitches from processed image regions"""
    
    with PROCESSING_TIME.labels(operation="generate_stitches").time():
        ACTIVE_JOBS.inc()
        
        try:
            logger.info("Starting stitch generation", 
                       regions_count=len(request.regions))
            
            result = await stitch_generator.generate_stitches(
                regions=request.regions,
                parameters=request.parameters,
                fabric_preset=request.fabric_preset
            )
            
            logger.info("Stitch generation completed",
                       total_stitches=result['stitch_ir']['metadata']['total_stitches'],
                       processing_time=result['processing_time'])
            
            return GenerateStitchesResponse(**result)
            
        except Exception as e:
            logger.error("Stitch generation failed", error=str(e))
            raise HTTPException(status_code=500, detail=f"Stitch generation failed: {str(e)}")
        
        finally:
            ACTIVE_JOBS.dec()

@app.post("/api/v1/convert-format", response_model=ConvertFormatResponse)
async def convert_format(request: ConvertFormatRequest):
    """Convert StitchIR to target embroidery format"""
    
    with PROCESSING_TIME.labels(operation="convert_format").time():
        ACTIVE_JOBS.inc()
        
        try:
            logger.info("Starting format conversion",
                       target_format=request.target_format,
                       filename=request.filename)
            
            result = await format_converter.convert_format(
                stitch_ir=request.stitch_ir,
                target_format=request.target_format,
                filename=request.filename
            )
            
            logger.info("Format conversion completed",
                       target_format=request.target_format,
                       file_size=result['file_size'],
                       processing_time=result['processing_time'])
            
            return ConvertFormatResponse(**result)
            
        except Exception as e:
            logger.error("Format conversion failed", error=str(e))
            raise HTTPException(status_code=500, detail=f"Format conversion failed: {str(e)}")
        
        finally:
            ACTIVE_JOBS.dec()

@app.get("/api/v1/formats")
async def get_supported_formats():
    """Get information about supported embroidery formats"""
    
    formats = {
        "DST": {
            "name": "Tajima DST",
            "description": "Professional embroidery standard format",
            "machines": ["Tajima", "SWF", "Happy", "ZSK"],
            "max_stitches": 1000000,
            "supports_colors": True,
        },
        "PES": {
            "name": "Brother PES", 
            "description": "Home embroidery format for Brother machines",
            "machines": ["Brother", "Babylock"],
            "max_stitches": 100000,
            "supports_colors": True,
        },
        "EXP": {
            "name": "Melco EXP",
            "description": "Industrial embroidery format",
            "machines": ["Melco", "Bernina"],
            "max_stitches": 500000,
            "supports_colors": True,
        },
        "JEF": {
            "name": "Janome JEF",
            "description": "Janome home embroidery format", 
            "machines": ["Janome", "Elna"],
            "max_stitches": 200000,
            "supports_colors": True,
        }
    }
    
    return {"supported_formats": formats}

@app.on_event("startup")
async def startup_event():
    """Initialize service on startup"""
    app.state.start_time = time.time()
    logger.info("StitchFlow Python Processor started successfully")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0", 
        port=8000,
        reload=True if os.getenv("NODE_ENV") == "development" else False,
        log_config={
            "version": 1,
            "disable_existing_loggers": False,
            "formatters": {
                "default": {
                    "format": "%(asctime)s - %(name)s - %(levelname)s - %(message)s",
                },
            },
            "handlers": {
                "default": {
                    "formatter": "default",
                    "class": "logging.StreamHandler",
                    "stream": "ext://sys.stdout",
                },
            },
            "root": {
                "level": "INFO",
                "handlers": ["default"],
            },
        }
    )