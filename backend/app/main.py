"""FastAPI Backend Application for Bosch Human Activity Recognition."""

from __future__ import annotations

import logging
from pathlib import Path
from contextlib import asynccontextmanager
from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field

from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.app.preprocessor import PreprocessingError
from backend.app.predictor import HARPredictor

# Set up logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("bosch_har_backend")

# Resolve artifact paths relative to project root
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "models" / "improved_human_activity_model.keras.zip"
SCALER_PATH = BASE_DIR / "models" / "improved_har_scaler.pkl"
LABELS_PATH = BASE_DIR / "models" / "activity_labels.json"

# Global predictor instance
predictor = HARPredictor(
    model_path=MODEL_PATH,
    scaler_path=SCALER_PATH,
    labels_path=LABELS_PATH,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load model, scaler, and labels on startup; clean up on shutdown."""
    logger.info("Initializing Bosch HAR predictor artifacts...")
    try:
        predictor.load()
        logger.info(
            "Predictor loaded successfully: model='%s', scaler_features=%d, classes=%d",
            predictor.model.name,
            predictor.scaler.n_features_in_,
            len(predictor.activity_labels),
        )
    except Exception as exc:
        logger.exception("Failed to load HAR artifacts during startup: %s", exc)
        raise exc
    yield
    logger.info("Shutting down Bosch HAR backend...")


app = FastAPI(
    title="Bosch Human Activity Recognition API",
    description="Real-time and batch CNN-LSTM inference API for IMU-based Human Activity Recognition.",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS for frontend access
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:5175",
    "http://127.0.0.1:5175",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)


class SensorReadingItem(BaseModel):
    ax: float = Field(..., description="Accelerometer X")
    ay: float = Field(..., description="Accelerometer Y")
    az: float = Field(..., description="Accelerometer Z")
    gx: float = Field(..., description="Gyroscope X")
    gy: float = Field(..., description="Gyroscope Y")
    gz: float = Field(..., description="Gyroscope Z")


class ManualPredictionRequest(BaseModel):
    readings: List[SensorReadingItem] = Field(..., description="List of 6-axis IMU readings")
    auto_pad: Optional[bool] = Field(
        default=False,
        description="Tile/repeat readings to 75 samples if fewer than 75 are provided (static posture evaluation)"
    )


@app.get("/", tags=["General"])
async def root() -> Dict[str, Any]:
    """Root endpoint providing service information."""
    return {
        "service": "Bosch Human Activity Recognition API",
        "version": "1.0.0",
        "status": "operational",
        "endpoints": {
            "health": "/api/health",
            "predict": "/api/predict",
            "predict_manual": "/api/predict/manual",
            "docs": "/docs",
        },
    }


@app.get("/api/health", tags=["Health"])
async def health_check() -> Dict[str, Any]:
    """
    Check the health of the API, model, scaler, and activity class mapping.
    """
    status_info = predictor.get_status()
    is_healthy = status_info["model_loaded"] and status_info["scaler_loaded"]
    return {
        "status": "healthy" if is_healthy else "unhealthy",
        "details": status_info,
    }


@app.post("/api/predict", tags=["Inference"])
async def predict_activity(file: UploadFile = File(...)) -> Dict[str, Any]:
    """
    Accepts an uploaded CSV file containing raw Bosch IMU sensor telemetry (ax, ay, az, gx, gy, gz).
    
    Performs validation, feature engineering (accelerometer and gyroscope magnitudes),
    StandardScaler normalization, 75-sample windowing (stride 25), and runs batch
    CNN-LSTM inference.
    """
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No file was uploaded."
        )

    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file format: '{file.filename}'. Only CSV files (.csv) are accepted."
        )

    try:
        csv_bytes = await file.read()
    except Exception as exc:
        logger.error("Failed to read uploaded file: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not read uploaded file: {str(exc)}"
        ) from exc

    try:
        results = predictor.predict_from_csv(csv_bytes)
        return {
            "status": "success",
            "filename": file.filename,
            **results
        }
    except PreprocessingError as pe:
        logger.warning("CSV preprocessing validation error: %s", pe)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(pe)
        ) from pe
    except Exception as exc:
        logger.exception("Inference error occurred: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal prediction error: {str(exc)}"
        ) from exc


@app.post("/api/predict/manual", tags=["Inference"])
async def predict_activity_manual(request: ManualPredictionRequest) -> Dict[str, Any]:
    """
    Accepts a JSON list of manual IMU sensor readings (ax, ay, az, gx, gy, gz).

    Performs feature engineering (acc_mag, gyro_mag), StandardScaler normalization,
    75-sample sliding window (stride 25), and batch CNN-LSTM inference.

    Requires at least 75 readings unless auto_pad=True (for static postures only).
    """
    readings_dicts = [r.model_dump() for r in request.readings]
    try:
        results = predictor.predict_from_readings(readings_dicts, auto_pad=request.auto_pad or False)
        return {
            "status": "success",
            "filename": "manual_input",
            **results,
        }
    except PreprocessingError as pe:
        logger.warning("Manual readings validation error: %s", pe)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(pe),
        ) from pe
    except Exception as exc:
        logger.exception("Manual inference error: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal prediction error: {str(exc)}",
        ) from exc

