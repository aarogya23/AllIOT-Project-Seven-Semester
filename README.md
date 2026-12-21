# 🥁 Virtual Air Drum System

## 📌 About the Project

The **Virtual Air Drum System** is an IoT-based project that allows users to play drum sounds in the air without using a physical drum kit.

The system uses ESP32 microcontrollers and MPU6050 motion sensors to detect the movement and acceleration of drumsticks. When a user performs a drumstick movement, the sensor detects the hit and sends the corresponding data wirelessly to a computer.

A Python-based application processes the received data and plays the corresponding drum sound in real time.

The main goal of this project is to create an affordable, portable, and interactive virtual drumming experience.

## ✨ Features

- Wireless drumstick movement detection.
- Motion tracking using MPU6050 sensors.
- ESP32-based wireless communication.
- Real-time drum sound generation.
- Different drum instruments, including:
  - Hi-Hat
  - Snare
  - Tom
  - Kick
- Python-based sound processing.
- Interactive virtual drum interface.

## 🛠️ Hardware Requirements

The following hardware components are used in this project:

- ESP32 Development Board
- MPU6050 Accelerometer and Gyroscope Sensor
- Li-Po Battery
- TP4056 Charging Module
- Boost Converter Module
- Power Switch
- Connecting Wires

## 💻 Software Requirements

- Arduino IDE
- Python
- Python Pygame (pygame-ce)
- ESP32 Board Package
- Wire Library
- Bluetooth Serial Communication

## ⚙️ Working Principle

1. The MPU6050 sensor detects the movement and acceleration of the drumsticks.
2. The ESP32 processes the sensor readings.
3. The detected drum hits are transmitted wirelessly to the computer using Bluetooth.
4. The Python application receives and processes the incoming data.
5. Based on the detected movement and drum zone, the application plays the corresponding drum sound.
6. The virtual drum interface provides visual feedback when a drum is played.

## 🔌 Hardware Connections

The MPU6050 sensor communicates with the ESP32 through the I2C protocol.

| MPU6050 | ESP32 |
|---|---|
| VCC | 3.3V |
| GND | GND |
| SDA | GPIO 21 |
| SCL | GPIO 22 |

**Note:** The I2C address of the MPU6050 is 0x68.

## 🚀 Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Install Python Dependencies

```bash
pip install pygame-ce pyserial
```

### 3. Upload ESP32 Code

- Open the ESP32 code in Arduino IDE.
- Select the appropriate ESP32 board.
- Select the correct COM port.
- Upload the code to the ESP32 boards.

### 4. Configure the Python Application

- Open the Python project.
- Configure the correct Bluetooth communication ports if required.
- Make sure the required drum sound files are available.

### 5. Run the Application

```bash
python main.py
```

## 🎵 Drum Sounds

The application uses different sound files for different drum instruments:

- `hihat.wav`
- `snare.wav`
- `tom.wav`
- `kick.wav`

## 🎯 Project Objectives

- To develop a wireless virtual musical instrument using IoT technology.
- To understand motion detection using accelerometer and gyroscope sensors.
- To implement wireless communication using ESP32.
- To integrate hardware components with a Python-based application.
- To create an affordable alternative to traditional electronic drum kits.

## 🔮 Future Improvements

- Add more virtual drum instruments.
- Improve motion detection accuracy.
- Develop a more advanced graphical user interface.
- Add customizable drum sound effects.
- Improve wireless communication stability.

## 👨‍💻 Project Category

**Internet of Things (IoT) Project**
