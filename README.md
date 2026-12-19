# 🌱 Krishi Drishti – Smart IoT-Based Plant Monitoring & Disease Detection System

Agricultural Vision | Smart Technology

*Grow Smart • Grow Green*

## 📌 Project Overview

**Krishi Drishti** is an IoT-based smart plant monitoring and disease detection system designed to help farmers monitor plant health and make better agricultural decisions using modern technology.

The system combines IoT sensors, real-time data monitoring, backend development, and Machine Learning to monitor environmental conditions, identify potential plant health issues, and detect plant diseases.

An ESP32 microcontroller collects real-time data from different sensors and sends it to the backend server. The backend is developed using **Java Spring Boot**, while **Python and Machine Learning** are used for plant disease detection through image analysis.

The collected information is presented through a web-based dashboard, allowing users to monitor plant conditions and receive useful agricultural insights.

## 🎯 Project Objectives

- Monitor soil moisture, temperature, humidity, pH, and light conditions.
- Monitor plant health using real-time sensor data.
- Detect plant diseases using Machine Learning and image processing.
- Provide real-time sensor information through a web dashboard.
- Generate alerts when environmental conditions become abnormal.
- Help farmers make informed decisions about plant care.
- Integrate IoT, Backend Development, and Artificial Intelligence into one agricultural solution.

## 🏗️ System Architecture

The project consists of three major components:

### 1. IoT Hardware – ESP32

The ESP32 acts as the central controller of the monitoring system.

It collects data from connected sensors, processes the readings, calculates a plant health score, and sends the collected information to the backend through Wi-Fi.

**Hardware Components:**

| Component | Purpose |
|---|---|
| ESP32 | Main microcontroller |
| DHT22 | Temperature and humidity monitoring |
| Soil Moisture Sensor | Measures soil moisture |
| pH Sensor | Monitors soil pH |
| LDR Sensor | Detects light and darkness |
| Battery Voltage Sensor | Monitors battery voltage |
| 20x4 LCD | Displays sensor information |
| 16x2 LCD | Displays health score and battery voltage |
| Buzzer | Provides audio alerts |
| LED | Indicates soil moisture warnings |

### 2. Backend – Java Spring Boot

Spring Boot is used to develop the backend REST API responsible for communication between the ESP32, Machine Learning service, database, and frontend dashboard.

**Backend Responsibilities:**

- Receive sensor data from the ESP32 through HTTP POST requests.
- Process and manage incoming sensor information.
- Store sensor readings in the database.
- Provide REST APIs for the frontend dashboard.
- Manage plant information and monitoring records.
- Communicate with the Python Machine Learning service.
- Handle disease detection results and recommendations.

**Technologies:**
- Java
- Spring Boot
- Spring Web
- REST API
- Spring Data JPA
- PostgreSQL / MySQL

### 3. Machine Learning – Python

Python is used to develop the plant disease detection module.

The Machine Learning component analyzes plant images to identify possible diseases and provides prediction results.

**Machine Learning Responsibilities:**

- Accept plant images for analysis.
- Preprocess and resize images.
- Extract relevant image features using a trained model.
- Identify possible plant diseases.
- Predict the disease category.
- Return prediction results and confidence scores.
- Provide disease-related information and suggested management actions.

**Technologies:**
- Python
- TensorFlow / Keras
- OpenCV
- NumPy
- Pandas
- Scikit-learn
- FastAPI (for ML service integration, if used)

## 🔌 IoT Sensor Monitoring Features

### 1. Soil Moisture Monitoring

Measures soil moisture and classifies the condition into:

- Very Dry
- Dry
- Moist
- Wet

### 2. Temperature and Humidity Monitoring

Uses the DHT22 sensor to monitor environmental temperature and humidity.

### 3. Soil pH Monitoring

Measures soil pH and classifies the readings as:

- Acidic
- Neutral
- Alkaline

### 4. Light Monitoring

Uses an LDR sensor to identify whether the surrounding environment is bright or dark.

The system also tracks:

- Total light duration.
- Total dark duration.
- Light percentage.
- System uptime.

### 5. Battery Monitoring

Monitors battery voltage and calculates an estimated battery percentage.

### 6. Plant Health Score

The system calculates a health score out of 100 based on sensor readings, including:

- Soil moisture.
- Soil pH.
- Temperature.
- Humidity.
- Light conditions.
- Battery condition.

### 7. Alert System

The ESP32 provides alerts when certain sensor readings cross configured thresholds.

Examples include:

- Low soil moisture.
- Abnormal soil pH.
- High or low temperature.
- Low battery voltage.

## 🖥️ LCD Display Features

The project uses two LCD displays.

**LCD 1 – 20x4**

Displays:
- Soil moisture percentage and status.
- Soil pH and status.
- Temperature and humidity.
- Live light and dark duration clocks.

**LCD 2 – 16x2**

Displays:
- Plant health score.
- Current light condition.
- Battery voltage.

## 🔄 Data Communication

The ESP32 communicates with the backend using Wi-Fi and HTTP POST requests.

**API Endpoint:**

`POST /api/data`

**Example Sensor Data (JSON):**

```json
{
  "temp": 25.5,
  "humidity": 65.0,
  "soil": 55,
  "ph": 6.5,
  "lux": 1,
  "lightSec": 3600,
  "darkSec": 1800,
  "lightPct": 66,
  "uptimeSec": 5400,
  "batV": 7.8,
  "batPct": 75,
  "health": 90,
  "soilStatus": "Moist",
  "phStatus": "Neutral",
  "tempStatus": "Ideal",
  "lightStatus": "Light",
  "batStatus": "Good",
  "lightSource": "LDR"
}
```

The ESP32 sends updated sensor information to the backend every 10 seconds.

## 🧠 Plant Disease Detection Workflow

The Machine Learning module works independently from the sensor monitoring process.

1. The user captures or uploads a plant image.
2. The image is sent to the Python Machine Learning service.
3. The image is preprocessed.
4. The trained ML model analyzes the image.
5. The model predicts the possible plant disease.
6. The prediction result and confidence score are returned.
7. The backend manages the result and makes it available to the dashboard.
8. The user receives relevant disease information and suggested actions.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| IoT | ESP32 |
| Programming | C++ / Arduino IDE |
| Backend | Java, Spring Boot |
| Machine Learning | Python, TensorFlow, Keras |
| Image Processing | OpenCV |
| Database | PostgreSQL / MySQL |
| Communication | Wi-Fi, HTTP, REST API |
| Frontend | Web Technologies |
| Data Format | JSON |
| Hardware Display | LCD 20x4, LCD 16x2 |

## 📂 Project Structure

```text
Krishi-Drishti/
│
├── IoT/
│   ├── Krishi_Drishti.ino
│   └── README.md
│
├── Backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   └── pom.xml
│
├── Machine-Learning/
│   ├── dataset/
│   ├── models/
│   ├── notebooks/
│   ├── predict.py
│   ├── train.py
│   └── requirements.txt
│
├── Frontend/
│
└── README.md
```

*Note: This is the proposed overall repository structure. Individual directories and files should be added as their respective components are developed.*

## 🚀 Installation and Setup

### 1. IoT Setup

1. Install Arduino IDE.
2. Install ESP32 board support.
3. Install the required libraries:
   - DHT sensor library.
   - LiquidCrystal_I2C.
   - WiFi.
   - HTTPClient.
4. Connect the sensors and LCD displays according to the circuit configuration.
5. Configure Wi-Fi credentials and backend server URL.
6. Upload the firmware to the ESP32.

### 2. Spring Boot Backend Setup

1. Install Java JDK.
2. Install Maven.
3. Configure the database connection.
4. Open the backend project.
5. Run the Spring Boot application.

```bash
mvn spring-boot:run
```

### 3. Python Machine Learning Setup

1. Install Python.
2. Navigate to the Machine Learning directory.
3. Create a virtual environment.
4. Install the required dependencies.

```bash
python -m venv venv
```

Activate the environment and install dependencies:

```bash
pip install -r requirements.txt
```

Run the prediction service after configuring the trained model and API:

```bash
python predict.py
```

## 🔮 Future Improvements

- Integration of advanced plant disease detection models.
- Support for multiple crop types.
- Real-time disease detection through image uploads.
- Automatic irrigation recommendations.
- Smart irrigation system integration.
- Cloud-based sensor data storage.
- Historical monitoring and analytics.
- Mobile application integration.
- AI-powered agricultural recommendations.
- Notifications for abnormal environmental conditions.

## 🌍 Expected Impact

Krishi Drishti aims to bring smart agricultural technology closer to farmers by combining IoT monitoring with Machine Learning-based plant disease detection.

By providing real-time environmental information and intelligent disease predictions, the system aims to support early identification of plant health problems, improve monitoring practices, and encourage data-driven agricultural decisions.

## 👨‍💻 Development Team

**Project Name:** Krishi Drishti

**Project Type:** IoT-Based Smart Agriculture and Plant Disease Detection System

**Developed as:** Academic / Innovation Project – BICT, Seventh Semester

**Institution:** Virinchi College

---

**Krishi Drishti – Grow Smart • Grow Green 🌱**

*Bringing IoT and Artificial Intelligence together for smarter agriculture.*
