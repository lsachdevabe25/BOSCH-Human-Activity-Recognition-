"""Data preprocessing and feature engineering for Bosch Human Activity Recognition."""

from __future__ import annotations

import io
from typing import Tuple, List, Dict, Any
import numpy as np
import pandas as pd


REQUIRED_SENSOR_COLUMNS = ["ax", "ay", "az", "gx", "gy", "gz"]
FEATURE_ORDER = ["ax", "ay", "az", "gx", "gy", "gz", "acc_mag", "gyro_mag"]
WINDOW_SIZE = 75
STRIDE = 25


class PreprocessingError(ValueError):
    """Raised when uploaded CSV fails validation or preprocessing."""
    pass


def parse_and_validate_csv(csv_bytes: bytes) -> pd.DataFrame:
    """
    Parse CSV file content and validate required sensor columns and data integrity.
    
    Validations:
      1. File is valid non-empty CSV.
      2. Contains the 6 required sensor columns (case-insensitive & stripped of whitespace).
      3. Any target/activity column is safely ignored.
      4. Sensor values are purely numeric (no text/corrupted values).
      5. No NaN or Infinite values.
      6. Minimum 75 rows (one full window).
    """
    if not csv_bytes or len(csv_bytes.strip()) == 0:
        raise PreprocessingError("The uploaded CSV file is empty.")

    try:
        # Read CSV with pandas (support utf-8 with or without BOM)
        df = pd.read_csv(io.BytesIO(csv_bytes), encoding="utf-8-sig")
    except Exception as exc:
        raise PreprocessingError(f"Failed to parse CSV file: {str(exc)}") from exc

    if df.empty:
        raise PreprocessingError("The uploaded CSV file contains no data rows.")

    # Standardize column names (lowercase and stripped)
    column_mapping = {col: str(col).strip().lower() for col in df.columns}
    df = df.rename(columns=column_mapping)

    # Check for presence of required sensor columns
    missing_columns = [col for col in REQUIRED_SENSOR_COLUMNS if col not in df.columns]
    if missing_columns:
        raise PreprocessingError(
            f"Missing required sensor column(s): {', '.join(missing_columns)}. "
            f"Expected columns: {', '.join(REQUIRED_SENSOR_COLUMNS)}."
        )

    # Retain sensor columns and drop/ignore any activity/label column if present
    sensor_df = df[REQUIRED_SENSOR_COLUMNS].copy()

    # Verify minimum row count for at least one window
    total_rows = len(sensor_df)
    if total_rows < WINDOW_SIZE:
        raise PreprocessingError(
            f"Insufficient data: CSV contains {total_rows} row(s). "
            f"A minimum of {WINDOW_SIZE} rows is required to form at least one inference window."
        )

    # Ensure all sensor columns are numeric
    for col in REQUIRED_SENSOR_COLUMNS:
        sensor_df[col] = pd.to_numeric(sensor_df[col], errors="coerce")

    # Check for NaNs or Infinite values
    nan_counts = sensor_df.isna().sum().to_dict()
    cols_with_nan = [col for col, count in nan_counts.items() if count > 0]
    if cols_with_nan:
        details = ", ".join(f"{col} ({nan_counts[col]} invalid)" for col in cols_with_nan)
        raise PreprocessingError(
            f"CSV contains missing, non-numeric, or NaN values in columns: {details}."
        )

    if np.isinf(sensor_df.values).any():
        raise PreprocessingError("CSV contains infinite (inf / -inf) numerical values.")

    return sensor_df


def validate_and_process_readings(
    readings: List[Dict[str, Any]],
    auto_pad: bool = False
) -> pd.DataFrame:
    """
    Validate a list of raw manual sensor readings dicts.
    Each reading must contain: ax, ay, az, gx, gy, gz.
    If len(readings) < WINDOW_SIZE (75):
      - If auto_pad is True: tiles the readings to 75 rows (useful for static posture simulation like Sitting/Standing).
      - If auto_pad is False: raises PreprocessingError explaining the CNN-LSTM window requirement.
    """
    if not readings or len(readings) == 0:
        raise PreprocessingError("No sensor readings provided. Please add at least one reading.")

    df = pd.DataFrame(readings)
    
    # Standardize column names (lowercase & stripped)
    column_mapping = {col: str(col).strip().lower() for col in df.columns}
    df = df.rename(columns=column_mapping)

    missing = [col for col in REQUIRED_SENSOR_COLUMNS if col not in df.columns]
    if missing:
        raise PreprocessingError(
            f"Missing required sensor keys: {', '.join(missing)}. "
            f"Expected: {', '.join(REQUIRED_SENSOR_COLUMNS)}."
        )

    sensor_df = df[REQUIRED_SENSOR_COLUMNS].copy()

    for col in REQUIRED_SENSOR_COLUMNS:
        sensor_df[col] = pd.to_numeric(sensor_df[col], errors="coerce")

    if sensor_df.isna().any().any():
        raise PreprocessingError("Manual readings contain missing, non-numeric or NaN values.")

    if np.isinf(sensor_df.values).any():
        raise PreprocessingError("Manual readings contain infinite (inf / -inf) numerical values.")

    total_rows = len(sensor_df)
    if total_rows < WINDOW_SIZE:
        if auto_pad:
            repeats = int(np.ceil(WINDOW_SIZE / total_rows))
            sensor_df = pd.concat([sensor_df] * repeats, ignore_index=True).iloc[:WINDOW_SIZE]
        else:
            raise PreprocessingError(
                f"Insufficient sequence length: You have provided {total_rows} reading(s). "
                f"The CNN-LSTM model requires a temporal window of at least {WINDOW_SIZE} consecutive "
                f"readings (window size = {WINDOW_SIZE}) to capture kinetic motion patterns and temporal cadence. "
                f"Please accumulate at least {WINDOW_SIZE} readings, or enable 'Repeat Static Posture to 75 Samples' to evaluate steady-state postures like Sitting or Standing."
            )

    return sensor_df


def engineer_features(sensor_df: pd.DataFrame) -> pd.DataFrame:
    """
    Compute accelerometer magnitude and gyroscope magnitude features,
    and enforce exact feature order:
    ['ax', 'ay', 'az', 'gx', 'gy', 'gz', 'acc_mag', 'gyro_mag'].
    """
    df = sensor_df.copy()

    # Accelerometer magnitude: sqrt(ax^2 + ay^2 + az^2)
    df["acc_mag"] = np.sqrt(df["ax"] ** 2 + df["ay"] ** 2 + df["az"] ** 2)

    # Gyroscope magnitude: sqrt(gx^2 + gy^2 + gz^2)
    df["gyro_mag"] = np.sqrt(df["gx"] ** 2 + df["gy"] ** 2 + df["gz"] ** 2)

    # Return exactly ordered features as expected by scaler and model
    return df[FEATURE_ORDER]


def create_sliding_windows(
    scaled_data: np.ndarray,
    window_size: int = WINDOW_SIZE,
    stride: int = STRIDE
) -> Tuple[np.ndarray, List[Dict[str, int]]]:
    """
    Generate sliding windows of shape (num_windows, window_size, num_features)
    and list of window row range metadata.
    """
    total_rows = len(scaled_data)
    windows: List[np.ndarray] = []
    window_ranges: List[Dict[str, int]] = []

    for start in range(0, total_rows - window_size + 1, stride):
        end = start + window_size
        windows.append(scaled_data[start:end])
        window_ranges.append({"start_row": start, "end_row": end - 1})

    windows_array = np.array(windows, dtype=np.float32)
    return windows_array, window_ranges

