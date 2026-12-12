"""Model and Scaler manager for Bosch Human Activity Recognition."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, Any, List, Optional
from collections import Counter
import joblib
import numpy as np
from keras.src.saving import saving_lib
from sklearn.preprocessing import StandardScaler

from backend.app.preprocessor import (
    parse_and_validate_csv,
    validate_and_process_readings,
    engineer_features,
    create_sliding_windows,
    FEATURE_ORDER,
    WINDOW_SIZE,
    STRIDE,
)


class HARPredictor:
    """Manages trained CNN-LSTM model, StandardScaler, and activity labels."""

    def __init__(
        self,
        model_path: str | Path,
        scaler_path: str | Path,
        labels_path: str | Path,
    ) -> None:
        self.model_path = Path(model_path)
        self.scaler_path = Path(scaler_path)
        self.labels_path = Path(labels_path)

        self.model = None
        self.scaler: Optional[StandardScaler] = None
        self.activity_labels: Dict[str, str] = {}
        self.is_loaded: bool = False

    def load(self) -> None:
        """Load artifacts once into memory and validate shapes and features."""
        # 1. Load activity labels
        if not self.labels_path.exists():
            raise FileNotFoundError(f"Labels file not found: {self.labels_path}")
        with open(self.labels_path, "r", encoding="utf-8") as f:
            self.activity_labels = json.load(f)

        # 2. Load scaler
        if not self.scaler_path.exists():
            raise FileNotFoundError(f"Scaler file not found: {self.scaler_path}")
        self.scaler = joblib.load(self.scaler_path)
        if getattr(self.scaler, "n_features_in_", None) != 8:
            raise ValueError(
                f"Scaler expects {getattr(self.scaler, 'n_features_in_', None)} features, expected 8."
            )

        # 3. Load model using verified file stream loader
        if not self.model_path.exists():
            raise FileNotFoundError(f"Model file not found: {self.model_path}")
        with open(self.model_path, "rb") as f:
            self.model = saving_lib._load_model_from_fileobj(
                f, custom_objects=None, compile=False, safe_mode=True
            )

        # Validate input/output shapes
        expected_input = (None, WINDOW_SIZE, len(FEATURE_ORDER))
        expected_output = (None, len(self.activity_labels))
        if self.model.input_shape != expected_input:
            raise ValueError(
                f"Model input shape mismatch: got {self.model.input_shape}, expected {expected_input}."
            )
        if self.model.output_shape != expected_output:
            raise ValueError(
                f"Model output shape mismatch: got {self.model.output_shape}, expected {expected_output}."
            )

        self.is_loaded = True

    def get_status(self) -> Dict[str, Any]:
        """Return operational status and metadata for health checks."""
        return {
            "model_loaded": self.is_loaded and self.model is not None,
            "model_name": getattr(self.model, "name", "unknown") if self.model else None,
            "input_shape": list(self.model.input_shape) if self.model else None,
            "output_shape": list(self.model.output_shape) if self.model else None,
            "scaler_loaded": self.is_loaded and self.scaler is not None,
            "scaler_features": getattr(self.scaler, "n_features_in_", None) if self.scaler else None,
            "classes": self.activity_labels,
        }

    def _run_inference_on_df(self, sensor_df: "pd.DataFrame") -> Dict[str, Any]:
        """Core inference logic shared across CSV and manual reading streams."""
        total_rows = len(sensor_df)

        # 1. Feature engineering (magnitudes)
        features_df = engineer_features(sensor_df)

        # 2. Apply saved StandardScaler
        scaled_matrix = self.scaler.transform(features_df.values)

        # 3. Generate sliding windows (75 time steps, stride 25)
        windows_tensor, window_ranges = create_sliding_windows(
            scaled_matrix, window_size=WINDOW_SIZE, stride=STRIDE
        )
        total_windows = len(windows_tensor)

        # 4. Batch inference with CNN-LSTM model
        raw_probabilities = self.model.predict(windows_tensor, verbose=0)

        # 5. Build per-window results and aggregate stats
        per_window_results: List[Dict[str, Any]] = []
        activity_counts: Counter[str] = Counter()

        for idx, (probs, row_range) in enumerate(zip(raw_probabilities, window_ranges)):
            predicted_class_id = int(np.argmax(probs))
            predicted_activity = self.activity_labels.get(
                str(predicted_class_id), f"Class {predicted_class_id}"
            )
            confidence = float(probs[predicted_class_id])
            activity_counts[predicted_activity] += 1

            prob_map = {
                self.activity_labels.get(str(class_idx), f"Class {class_idx}"): round(float(p), 4)
                for class_idx, p in enumerate(probs)
            }

            per_window_results.append({
                "window_number": idx + 1,
                "row_range": {
                    "start": row_range["start_row"],
                    "end": row_range["end_row"]
                },
                "predicted_class_id": predicted_class_id,
                "predicted_activity": predicted_activity,
                "confidence_percentage": round(confidence * 100, 2),
                "probabilities": prob_map,
            })

        # Calculate percentages and most frequent activity
        activity_distribution = {
            label: activity_counts.get(label, 0)
            for label in self.activity_labels.values()
        }
        activity_percentages = {
            label: round((count / total_windows) * 100, 2)
            for label, count in activity_distribution.items()
        }
        most_frequent_activity = (
            activity_counts.most_common(1)[0][0] if activity_counts else "Unknown"
        )

        return {
            "summary": {
                "total_rows": total_rows,
                "total_windows": total_windows,
                "window_size": WINDOW_SIZE,
                "stride": STRIDE,
                "most_frequent_activity": most_frequent_activity,
                "activity_distribution": activity_distribution,
                "activity_percentages": activity_percentages,
            },
            "windows": per_window_results,
        }

    def predict_from_csv(self, csv_bytes: bytes) -> Dict[str, Any]:
        """
        End-to-end inference pipeline for uploaded CSV bytes.
        """
        if not self.is_loaded or self.model is None or self.scaler is None:
            raise RuntimeError("Model and scaler are not loaded.")

        sensor_df = parse_and_validate_csv(csv_bytes)
        return self._run_inference_on_df(sensor_df)

    def predict_from_readings(
        self,
        readings: List[Dict[str, Any]],
        auto_pad: bool = False
    ) -> Dict[str, Any]:
        """
        End-to-end inference pipeline for manual telemetry reading objects.
        """
        if not self.is_loaded or self.model is None or self.scaler is None:
            raise RuntimeError("Model and scaler are not loaded.")

        sensor_df = validate_and_process_readings(readings, auto_pad=auto_pad)
        return self._run_inference_on_df(sensor_df)

