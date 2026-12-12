# BOSCH Human Activity Recognition (HAR) Project

An AI-powered Human Activity Recognition project designed to identify and classify human activities using a machine learning/deep learning model.

## 📌 Project Overview

Human Activity Recognition (HAR) is a technology that uses data and artificial intelligence to identify different human activities.

This project uses a trained AI model to perform human activity recognition. It includes a Python-based backend, a frontend interface, trained model files, and test datasets.

The project is organized into separate backend and frontend components to make development and maintenance easier.

## 🎯 Project Objectives

- Develop an AI-based Human Activity Recognition system.
- Use a trained deep learning model for activity classification.
- Process input data through the backend.
- Provide a frontend interface for interacting with the application.
- Test the system using sample datasets.
- Organize the project into reusable and maintainable components.

## 🛠️ Technologies Used

### Backend
- Python
- TensorFlow / Keras
- Scikit-learn
- NumPy and other dependencies listed in `requirements.txt`

### Frontend
- HTML
- JavaScript
- Vite
- Tailwind CSS

### Machine Learning
- Trained Keras model
- Scaler for data preprocessing
- JSON file containing activity labels

## 📂 Project Structure

```text
BOSCH-Human-Activity-Recognition/
│
├── backend/
│   ├── app/
│   ├── models/
│   │   ├── activity_labels.json
│   │   ├── improved_har_scaler.pkl
│   │   └── improved_human_activity_model.keras.zip
│   │
│   ├── __init__.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── test_data/
│   ├── real_jogging.csv
│   ├── real_sitting.csv
│   ├── real_standing.csv
│   ├── real_walking.csv
│   ├── real_walking_downstairs.csv
│   ├── real_walking_upstairs.csv
│   ├── invalid_too_few_rows.csv
│   └── invalid_with_nan.csv
│
├── .gitignore
└── README.md
```

## 🤖 Machine Learning Model

The project contains the following model-related files:

| File | Purpose |
|---|---|
| `improved_human_activity_model.keras.zip` | Trained Keras model |
| `improved_har_scaler.pkl` | Scaler used for data preprocessing |
| `activity_labels.json` | Activity label information |

These files are stored in the backend's `models` directory.

## 📊 Test Data

The `test_data` folder contains sample CSV files for testing different activity categories.

It includes:

- Real jogging
- Real sitting
- Real standing
- Real walking
- Real walking downstairs
- Real walking upstairs

It also includes invalid test datasets to check how the application handles:
- Insufficient rows of input data.
- Missing or NaN values.

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/lsachdevabe25/BOSCH-Human-Activity-Recognition.git
```

### 2. Navigate to the Project Folder

```bash
cd BOSCH-Human-Activity-Recognition
```

### 3. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the virtual environment on Windows:

```bash
.venv\Scripts\activate
```

Install the required Python packages:

```bash
pip install -r requirements.txt
```

### 4. Frontend Setup

Open a new terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install the frontend dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal to access the frontend.

### 5. Start the Backend

Run the backend using its configured application entry point from the `backend` directory. The exact startup command depends on the Python application file and framework used in `backend/app`.

## 🧪 Testing

The project includes sample datasets in the `test_data` directory.

These datasets can be used to test activity recognition and validate how the application handles different input conditions.

## 🚀 Future Improvements

- Improve activity recognition accuracy.
- Expand the range of recognizable activities.
- Improve frontend user experience.
- Enhance data preprocessing and validation.
- Add support for real-time activity recognition.
- Improve model performance and efficiency.

## 👩‍💻 Repository

**GitHub Repository:**

https://github.com/lsachdevabe25/BOSCH-Human-Activity-Recognition

## 📄 License

No license has currently been specified for this project.

---

**BOSCH Human Activity Recognition Project**

*Artificial Intelligence | Machine Learning | Human Activity Recognition*
