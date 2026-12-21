#include <Wire.h>
#include <math.h>

// ================= MPU =================
const uint8_t MPU_ADDR = 0x68;
const float ACC_LSB_PER_G = 4096.0;

// ================= HIT SETTINGS =================
const float HIT_HIGH = 2.8;
const float PEAK_MIN = 3.0;
const float DECAY_RATIO = 0.55;
const uint16_t MAX_ARMED_MS = 110;
const uint16_t REFRACTORY_MS = 80;

// ================= ZONE SETTINGS =================
// Negative roll side = HIHAT
// Positive roll side = SNARE
const float SIDE_THRESHOLD = 8.0;

// Change to false if your physical left and right sides are reversed.
const bool LEFT_IS_NEGATIVE = true;

// zone: 0 = HIHAT, 1 = SNARE
uint8_t zone = 0;
uint8_t hitZone = 0;

// Smoothed orientation used only for zone detection
float zoneAccel[3] = {0, 0, 1};
const float ZONE_SMOOTH = 0.08;

// ================= STATE =================
enum { WAITING, ARMED };
uint8_t state = WAITING;

float peakMag = 0;
unsigned long armedAt = 0;
unsigned long lastHit = 0;

// ================= MPU FUNCTIONS =================
void mpuWrite(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(reg);
  Wire.write(val);
  Wire.endTransmission();
}

void mpuInit() {
  mpuWrite(0x6B, 0x00); // Wake up MPU6050
  mpuWrite(0x1A, 0x03); // Low pass filter
  mpuWrite(0x1C, 0x10); // +/- 8g range
}

float readAccel(float a[3]) {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x3B);
  Wire.endTransmission(false);
  Wire.requestFrom(MPU_ADDR, (uint8_t)6);

  if (Wire.available() < 6) {
    a[0] = 0;
    a[1] = 0;
    a[2] = 1;
    return 1.0;
  }

  float mag2 = 0;

  for (int i = 0; i < 3; i++) {
    int16_t raw = (Wire.read() << 8) | Wire.read();
    a[i] = raw / ACC_LSB_PER_G;
    mag2 += a[i] * a[i];
  }

  return sqrt(mag2);
}

// ================= ZONE DETECTION =================
float getRollAngle(float a[3]) {
  float roll = atan2(a[1], a[2]) * 180.0 / PI;

  if (!LEFT_IS_NEGATIVE) {
    roll = -roll;
  }

  return roll;
}

void updateZoneAccel(float a[3], float mag) {
  // Update orientation only while the stick is relatively calm.
  if (mag < HIT_HIGH * 0.75) {
    for (int i = 0; i < 3; i++) {
      zoneAccel[i] =
        zoneAccel[i] * (1.0 - ZONE_SMOOTH) +
        a[i] * ZONE_SMOOTH;
    }
  }
}

uint8_t detectZone(float a[3], uint8_t currentZone) {
  float roll = getRollAngle(a);

  // The negative side selects HIHAT.
  if (roll < -SIDE_THRESHOLD) {
    return 0;
  }

  // The positive side selects SNARE.
  if (roll > SIDE_THRESHOLD) {
    return 1;
  }

  // Keep the previous zone in the center band to prevent flickering.
  return currentZone;
}

// ================= OUTPUT =================
void sendHit(float peak, uint8_t z) {
  char drum = (z == 0) ? 'H' : 'S';

  int vel =
    (int)((peak - HIT_HIGH) * (127 - 30) / (8.0 - HIT_HIGH)) + 30;

  if (vel < 30) vel = 30;
  if (vel > 127) vel = 127;

  Serial.print(drum);
  Serial.println(vel);
}

// ================= SETUP =================
void setup() {
  Serial.begin(115200);

  Wire.begin();
  Wire.setClock(400000);

  mpuInit();
  delay(500);

  Serial.println("AIR DRUM READY");
}

// ================= LOOP =================
void loop() {
  float a[3];
  float mag = readAccel(a);
  unsigned long now = millis();

  updateZoneAccel(a, mag);

  // Select a side only while calm and waiting for a hit.
  if (state == WAITING && mag < HIT_HIGH * 0.75) {
    zone = detectZone(zoneAccel, zone);
  }

  // ================= HIT DETECTION =================
  if (now - lastHit >= REFRACTORY_MS) {
    if (state == WAITING) {
      if (mag > HIT_HIGH) {
        state = ARMED;
        peakMag = mag;
        armedAt = now;
 
        // Lock this side for the entire hit.
        hitZone = zone;
      }
    } else {
      if (mag > peakMag) {
        peakMag = mag;
      }

      if (peakMag >= PEAK_MIN && mag < peakMag * DECAY_RATIO) {
        sendHit(peakMag, hitZone);

        lastHit = now;
        state = WAITING;
        peakMag = 0;
      } else if (now - armedAt > MAX_ARMED_MS) {
        state = WAITING;
        peakMag = 0;
      }
    }
  }

  delay(8);
}
