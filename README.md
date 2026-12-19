# Night Patrolling Robot

An IoT-based autonomous patrol robot designed to detect obstacles, monitor possible motion, and send photographs to an owner through Telegram.

## Overview

The project combines an Arduino UNO for navigation and sensor control with an ESP32-S3-CAM for image capture and Wi-Fi communication. The robot patrols forward, stops when an obstacle is within 40 cm, checks the PIR sensor, and triggers a camera alert when motion is detected. It then scans both sides and turns toward the clearer path.

## Objectives

- Automate basic patrol and obstacle avoidance.
- Detect possible human or animal movement using a PIR sensor.
- Capture and send photographs through the Telegram Bot API.
- Provide an audible alert using a buzzer.

## Hardware Components

| Component | Quantity | Purpose |
|---|---:|---|
| Arduino UNO | 1 | Navigation and sensor control |
| ESP32-S3-CAM with OV2640 | 1 | Image capture and Wi-Fi communication |
| L298N motor driver | 2 | Control DC motor direction |
| DC geared motor | 4 | Robot movement |
| Ultrasonic sensor | 1 | Measure obstacle distance |
| Servo motor | 1 | Rotate the ultrasonic sensor for scanning |
| PIR motion sensor | 1 | Detect changes in infrared radiation |
| Buzzer | 1 | Audible alert |
| Battery pack | 1 | Supply power |
| Resistors (1 kΩ and 2 kΩ) | 1 each | Reduce the trigger signal voltage |
| Chassis, jumper wires and USB cables | As needed | Assembly and programming |

## Software and Technologies

- Arduino IDE
- Embedded C/C++
- Arduino Servo library
- ESP32 camera library
- Wi-Fi and HTTPS
- Telegram Bot API

## Working Principle

1. The Arduino initializes the sensors, servo, motor drivers and buzzer.
2. The robot moves forward while measuring the distance ahead.
3. When an obstacle is within 40 cm, the robot stops.
4. The Arduino samples the PIR sensor five times. At least three HIGH readings indicate possible motion.
5. If motion is detected, the Arduino sends a 500 ms trigger pulse to the ESP32-S3-CAM.
6. The ESP32 captures a photograph and uploads it to Telegram over Wi-Fi. The Arduino also activates the buzzer three times after sending the trigger.
7. The servo scans both sides, and the robot turns toward the side with more space before resuming patrol.

The PIR sensor detects changes in infrared radiation; it does not conclusively identify a living being or a person.

## System Architecture

```mermaid
flowchart TD
    A[Arduino UNO] --> B[Motor drivers and DC motors]
    C[Ultrasonic sensor] --> A
    D[PIR sensor] --> A
    A --> E[Servo motor]
    A --> F[Buzzer]
    A -->|Trigger via voltage divider| G[ESP32-S3-CAM]
    G -->|Wi-Fi and HTTPS| H[Telegram Bot API]
    H --> I[Owner]
```

## Pin Configuration

### Arduino UNO

| Component | Pin |
|---|---|
| L298N driver 1 IN1–IN4 | D2, D3, D4, D5 |
| L298N driver 2 IN1–IN4 | D8, D9, D10, D11 |
| Ultrasonic TRIG | A0 |
| Ultrasonic ECHO | A1 |
| PIR sensor | A2 |
| Buzzer | A3 |
| Servo signal | D6 |
| Camera trigger | D7 |

### ESP32-S3-CAM

| Signal | GPIO |
|---|---:|
| Camera trigger | 14 |
| XCLK | 15 |
| SIOD | 4 |
| SIOC | 5 |
| Y9, Y8, Y7, Y6 | 16, 17, 18, 12 |
| Y5, Y4, Y3, Y2 | 10, 8, 9, 11 |
| VSYNC | 6 |
| HREF | 7 |
| PCLK | 13 |

**Wiring note:** Connect Arduino D7 to ESP32 GPIO14 through a suitable 5 V to 3.3 V level shifter or voltage divider. With a divider, place 1 kΩ between D7 and GPIO14 and 2 kΩ between GPIO14 and GND. Connect the boards' grounds together. GPIO13 is reserved for camera PCLK. Leave GPIO0 disconnected from GND for normal boot. Verify the power supply arrangement before connecting USB and external power simultaneously.

## Setup and Installation

1. Install Arduino IDE and the appropriate Arduino AVR and ESP32 board packages.
2. Connect the components according to the pin configuration and check the power connections.
3. Create a Telegram bot using BotFather and obtain the bot token and destination chat ID.
4. Configure the ESP32 sketch with your Wi-Fi SSID, password, bot token and chat ID.
5. Upload the Arduino sketch to the UNO and the camera sketch to the ESP32-S3-CAM separately.
6. Reconnect the trigger circuit, power the robot, and test the patrol and notification flow in a controlled area.

Keep credentials out of the repository. Use placeholders or a local configuration file excluded by `.gitignore`. Rotate any previously exposed credentials.

## Applications

- Campus and office monitoring
- Residential surveillance
- Warehouse monitoring
- IoT and robotics education

## Limitations

- PIR sensing can miss stationary people and may produce false positives.
- Photo delivery requires a working Wi-Fi connection and Telegram access.
- Ultrasonic readings depend on the shape and surface of nearby objects.
- The system is a prototype, not a replacement for professional security equipment.

## Conclusion

The Night Patrolling Robot demonstrates how embedded controllers, sensors, motor control and IoT communication can be combined into an autonomous surveillance prototype.
