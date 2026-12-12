
// Base URL configuration for Bosch HAR Backend
export const API_BASE_URL = "http://127.0.0.1:8000";

/**
 * Health check URL
 */
const getHealthUrls = () => {
  return ["http://127.0.0.1:8000/api/health"];
};

let activeBackendBase = API_BASE_URL;

/**
 * Check backend health status and retrieve model details
 */
export async function checkBackendHealth() {
  const candidateUrls = getHealthUrls();
  let lastError = null;

  for (const url of candidateUrls) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();

        const parsed = new URL(url);
        activeBackendBase = `${parsed.protocol}//${parsed.host}`;

        return {
          connected: true,
          data,
          urlUsed: url,
        };
      }

      lastError = new Error(`HTTP ${response.status}`);
    } catch (err) {
      clearTimeout(timeoutId);
      lastError = err;
    }
  }

  return {
    connected: false,
    error:
      lastError?.name === "AbortError"
        ? "Connection timed out. Backend server is not responding."
        : "Cannot connect to Bosch HAR Backend at http://127.0.0.1:8000. Ensure the server is running.",
  };
}

/**
 * Upload a CSV file and obtain CNN-LSTM predictions
 */
export async function predictActivityFromCsv(file) {
  if (!file) {
    throw new Error("Please select a CSV file first.");
  }

  const formData = new FormData();
  formData.append("file", file);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000);

  const endpoint = `${activeBackendBase}/api/predict`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const payload = await response.json();

    if (!response.ok) {
      const errorMsg =
        payload.detail ||
        payload.message ||
        `Prediction failed with status ${response.status}`;

      throw new Error(errorMsg);
    }

    return payload;
  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === "AbortError") {
      throw new Error(
        "Prediction request timed out. The file might be excessively large."
      );
    }

    throw error;
  }
}

/**
 * Send manual IMU sensor readings to the CNN-LSTM model for prediction.
 * @param {Array<{ax,ay,az,gx,gy,gz}>} readings  – array of raw sensor objects
 * @param {boolean} autoPad – repeat rows to reach 75 (for static posture evaluation)
 */
export async function predictActivityFromReadings(readings, autoPad = false) {
  if (!readings || readings.length === 0) {
    throw new Error("No sensor readings to predict. Please add at least one row.");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000);

  const endpoint = `${activeBackendBase}/api/predict/manual`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ readings, auto_pad: autoPad }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const payload = await response.json();

    if (!response.ok) {
      const errorMsg =
        payload.detail ||
        payload.message ||
        `Prediction failed with status ${response.status}`;
      throw new Error(errorMsg);
    }

    return payload;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === "AbortError") {
      throw new Error("Prediction request timed out.");
    }
    throw error;
  }
}
