# Aurix – Human Following Smart Trolley

**An IoT-based human-following trolley using ESP32, Bluetooth Low Energy (BLE), ultrasonic sensors, and IBT-2 motor drivers.**

## 1. Project Overview

Aurix is a smart human-following trolley designed to follow a person carrying a smartphone that advertises a specific Bluetooth Low Energy (BLE) device name.

The ESP32 continuously scans for a BLE device named `Aurix` and measures its Received Signal Strength Indicator (RSSI) to estimate proximity.

Three ultrasonic sensors are used to detect surrounding objects and assist with steering. The ESP32 processes the sensor readings and controls the trolley's motors through two IBT-2 motor drivers.

### Main Features

- Human following using BLE signal strength.
- Three ultrasonic sensors for distance measurement.
- Automatic left and right steering.
- Forward and backward movement.
- Emergency obstacle detection.
- Automatic stopping when the BLE target is lost.
- Green and red LED status indicators.
- Buzzer alerts.
- Non-blocking motor direction reversal using a motion state machine.

## 2. Hardware Components

| Component | Quantity | Purpose |
|---|---:|---|
| ESP32 Development Board | 1 | Main controller |
| IBT-2 Motor Driver (BTS7960) | 2 | Controls DC motors |
| DC Motors | 2 or more | Trolley movement |
| HC-SR04 Ultrasonic Sensor | 3 | Distance detection |
| IR Sensor | 2 | Optional steering override |
| Green LED | 1 | Normal operation indicator |
| Red LED | 1 | Warning indicator |
| Buzzer | 1 | Audible alerts |
| Smartphone | 1 | BLE advertising device |
| Battery | 1 | Power supply |
| Jumper wires | As required | Connections |
| Chassis and wheels | 1 set | Trolley structure |

## 3. ESP32 GPIO Pin Configuration

All GPIO connections below are based on the current Aurix source code.

### 3.1 Ultrasonic Sensor Connections

Three ultrasonic sensors are installed at the front of the trolley.

| Sensor | TRIG Pin | ECHO Pin | GPIO |
|---|---|---|---|
| Left Ultrasonic | TRIG | ECHO | 22, 23 |
| Center Ultrasonic | TRIG | ECHO | 5, 18 |
| Right Ultrasonic | TRIG | ECHO | 25, 33 |

**Sensor positioning:**

- Left sensor: Detects objects on the left side.
- Center sensor: Measures the distance directly in front.
- Right sensor: Detects objects on the right side.

### 3.2 IR Sensor Connections

| IR Sensor | ESP32 GPIO |
|---|---:|
| Left IR Sensor | GPIO 32 |
| Right IR Sensor | GPIO 19 |

The current code reads both IR sensors as active LOW.

**Important:** IR confirmation is disabled in the current implementation because `IR_CONFIRM` is set to `99999`. Therefore, these sensors do not currently trigger steering.

### 3.3 IBT-2 Motor Driver Connections

Aurix uses two IBT-2 motor drivers to control the left and right motor groups.

**Left Motor Driver**

| IBT-2 Pin | ESP32 GPIO |
|---|---:|
| RPWM | GPIO 26 |
| LPWM | GPIO 27 |

**Right Motor Driver**

| IBT-2 Pin | ESP32 GPIO |
|---|---:|
| RPWM | GPIO 14 |
| LPWM | GPIO 13 |

The ESP32 uses PWM signals to control the motor speed and direction.

| Movement | Left Motor | Right Motor |
|---|---|---|
| Forward | RPWM | RPWM |
| Backward | LPWM | LPWM |
| Turn Left | LPWM | RPWM |
| Turn Right | RPWM | LPWM |
| Stop | Both PWM = 0 | Both PWM = 0 |

**Motor driver wiring notes:**

- Connect the motor power supply to the IBT-2 motor power terminals according to the driver's specifications.
- Connect the motor outputs to the corresponding DC motors.
- Connect ESP32 GND and motor driver logic GND together.
- Connect the IBT-2 enable pins (R_EN and L_EN) to an appropriate enabled logic level according to the module documentation.
- Do not power the motors directly from the ESP32.
- Use a suitable battery and power supply for the motor drivers.

### 3.4 LED and Buzzer Connections

| Component | ESP32 GPIO |
|---|---:|
| Green LED | GPIO 15 |
| Red LED | GPIO 16 |
| Buzzer | GPIO 21 |

LED indicators:

- Green LED: Normal following and operating state.
- Red LED: BLE lost, obstacle warning, or out-of-range condition.
- Both LEDs OFF: Idle or very-close hold condition.

The buzzer provides short audible warnings for important events.

## 4. Complete GPIO Pin Summary

| GPIO | Connected Component |
|---|---|
| GPIO 5 | Center Ultrasonic TRIG |
| GPIO 13 | Right IBT-2 LPWM |
| GPIO 14 | Right IBT-2 RPWM |
| GPIO 15 | Green LED |
| GPIO 16 | Red LED |
| GPIO 18 | Center Ultrasonic ECHO |
| GPIO 19 | Right IR Sensor |
| GPIO 21 | Buzzer |
| GPIO 22 | Left Ultrasonic TRIG |
| GPIO 23 | Left Ultrasonic ECHO |
| GPIO 25 | Right Ultrasonic TRIG |
| GPIO 26 | Left IBT-2 RPWM |
| GPIO 27 | Left IBT-2 LPWM |
| GPIO 32 | Left IR Sensor |
| GPIO 33 | Right Ultrasonic ECHO |

**Electrical safety:** HC-SR04 ECHO outputs can be 5V. ESP32 GPIO inputs are not 5V tolerant, so use an appropriate voltage divider or level shifter on each ECHO connection. Also check the ESP32 board's boot-strapping pin requirements, especially GPIO 5 and GPIO 15, before connecting external circuitry.

## 5. Software Requirements

The project uses the Arduino IDE and ESP32 Arduino Core 3.x.

### Required Software

1. Arduino IDE 2.x
2. ESP32 board package
3. ESP32 BLE library included with the ESP32 Arduino Core
4. nRF Connect mobile application

### Required Libraries

```cpp
#include <BLEDevice.h>
#include <BLEScan.h>
#include <BLEAdvertisedDevice.h>
```

These libraries provide BLE initialization, scanning, and device discovery.

## 6. How to Upload the Code

### Step 1: Install Arduino IDE

Download and install Arduino IDE:

https://www.arduino.cc/en/software

### Step 2: Install ESP32 Board Support

1. Open Arduino IDE.
2. Open Boards Manager.
3. Search for ESP32.
4. Install the ESP32 board package.
5. Select your ESP32 development board.

Use ESP32 Arduino Core 3.x because the code uses the `ledcAttach()` PWM API.

### Step 3: Connect ESP32

Connect the ESP32 to your computer using a USB cable.

Select the appropriate:

- Board: ESP32 Dev Module (if applicable).
- Port: The COM port assigned to your ESP32.
- Upload speed: Use a supported speed for your board.

### Step 4: Upload the Program

1. Open the Aurix Arduino source file.
2. Verify the code.
3. Select the correct board and port.
4. Upload the program.
5. Open Serial Monitor at 115200 baud.

Expected startup message:

```text
Aurix Ready — waiting for BLE...
```

## 7. How to Connect Aurix Using Bluetooth

Aurix uses Bluetooth Low Energy (BLE) scanning to identify the smartphone.

The ESP32 scans for a device advertising the name:

```text
Aurix
```

### Smartphone Setup

1. Install nRF Connect on your Android smartphone.
2. Open the application.
3. Start advertising using the BLE advertising feature.
4. Configure the advertised device name as:

```text
Aurix
```

5. Start advertising.
6. Keep the phone within the trolley's operating range.

**Important:** The ESP32 is scanning for BLE advertisements, not establishing a conventional Bluetooth pairing connection. The smartphone must actively advertise the correct name.

## 8. Working Principle

### Step 1: System Initialization

When the trolley is powered ON:

- ESP32 initializes the GPIO pins.
- Motor PWM channels are configured.
- LEDs and buzzer are initialized.
- BLE scanning is started.
- The system waits for the smartphone advertising as Aurix.

### Step 2: BLE Detection

The ESP32 scans for the advertised BLE name `Aurix`.

When the target is detected:

- The ESP32 reads the RSSI value.
- The latest RSSI is stored.
- The target is marked as present.

RSSI is used as an approximate indicator of proximity, not an exact distance measurement.

### Step 3: Ultrasonic Distance Detection

The three ultrasonic sensors continuously measure the surrounding distance.

The ESP32 uses the measurements to determine:

- Whether an obstacle is nearby.
- Whether the person is closer to the left or right side.
- Whether the trolley should move forward or turn.

### Step 4: Motor Control

Based on BLE status and ultrasonic readings, the ESP32 controls the two IBT-2 motor drivers.

The trolley can:

- Move forward.
- Turn left.
- Turn right.
- Move backward.
- Stop.

### Step 5: Safety Mechanism

The system checks for:

- Lost BLE connection.
- Very close obstacles.
- Excessively strong BLE signal.
- Target out-of-range conditions.

When a safety condition is detected, the trolley stops or performs the programmed safety response.

## 9. Important Control Parameters

The following values are configured in the Arduino source code.

### Distance Thresholds

| Parameter | Value | Purpose |
|---|---:|---|
| STOP_DIST | 20 cm | Emergency obstacle stop |
| TOO_CLOSE_DIST | 30 cm | Backward movement threshold |
| MAINTAIN_DIST | 40 cm | Maintain following distance |
| FOLLOW_DIST | 90 cm | Maximum following distance |
| FOLLOW_REENTER | 70 cm | Re-entry threshold |
| TURN_THRESHOLD | 20 cm | Steering difference threshold |

### Motor Speed

| Parameter | Value |
|---|---:|
| SPEED | 120 |
| TURN_SPEED | 150 |
| BACK_SPEED | 120 |
| PWM Frequency | 1000 Hz |
| PWM Resolution | 8 bits |

PWM values are in the range 0–255.

### BLE Configuration

| Parameter | Value |
|---|---:|
| Target Name | Aurix |
| RSSI_LOST | -92 |
| RSSI_TOO_CLOSE | -45 |
| BLE Scan Time | 1 second |
| Maximum Missed Scans | 5 |

### Motion Reversal

The project uses a motion state machine to avoid unnecessary motor stop-start operations.

When the trolley changes direction from left to right or right to left, it applies an 80 ms non-blocking settling period before applying the new direction.

## 10. Project Folder Structure

A recommended project structure:

```text
Aurix/
│
├── README.md
│
├── Arduino/
│   └── Aurix.ino
│
├── Documentation/
│   ├── Circuit-Diagram.png
│   └── Hardware-Connections.png
│
├── Images/
│   ├── Aurix-Front.jpg
│   ├── Aurix-Side.jpg
│   └── Aurix-Complete.jpg
│
└── LICENSE
```

## 11. Troubleshooting

| Problem | Possible Solution |
|---|---|
| ESP32 does not detect the phone | Check BLE advertising name and ensure advertising is active. |
| Ultrasonic sensor returns 999 | Check TRIG/ECHO wiring and sensor power. |
| Motors do not rotate | Check motor power, common ground, enable pins, and motor wiring. |
| Motors rotate in the wrong direction | Check motor polarity and driver output connections. |
| Trolley stops unexpectedly | Check BLE RSSI, missed scans, and ultrasonic readings. |
| Buzzer does not work | Check buzzer type, polarity, and GPIO 21 connection. |
| ESP32 fails to boot | Check wiring on GPIO 5 and GPIO 15 and other boot-related connections. |

## 12. Safety and Testing Notes

Before testing the trolley:

1. Verify all wiring and power connections.
2. Test the ESP32 and sensors without connecting motor power.
3. Verify BLE detection through Serial Monitor.
4. Test motor direction with the trolley wheels safely raised.
5. Check the emergency stop and obstacle detection.
6. Test in a controlled, open environment with a clear stopping area.

Do not rely on the prototype's ultrasonic and BLE readings as a certified collision-avoidance system. RSSI can fluctuate due to obstacles, phone orientation, and radio interference.

## 13. Future Improvements

- Improve BLE-based proximity estimation.
- Add better sensor filtering.
- Enable and calibrate IR-based steering.
- Add battery voltage monitoring.
- Develop a mobile application for trolley monitoring.
- Add real-time sensor monitoring through Wi-Fi.
- Improve obstacle avoidance and safety mechanisms.

## 14. Conclusion

Aurix demonstrates how IoT technology, BLE communication, ultrasonic sensing, and embedded motor control can be combined to develop a smart human-following trolley.

The ESP32 acts as the central controller, processing sensor information and controlling the movement of the trolley through IBT-2 motor drivers.

The project aims to explore smart mobility, automation, and practical applications of IoT technology.

---

**Project Name:** Aurix – Human Following Smart Trolley  
**Controller:** ESP32  
**Communication:** Bluetooth Low Energy (BLE)  
**Motor Driver:** IBT-2 (BTS7960)  
**Programming Language:** C++ (Arduino Framework)
