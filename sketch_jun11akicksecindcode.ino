/*
  Virtual Air Drum — Kick Drum
  Arduino Uno + MPU6050, USB @ 115200

  Fires "KICK" at the exact moment of impact.
  Strong hits fire instantly (zero delay).
  COOLDOWN state prevents return-stroke or double triggers.
  Send 'R' to recalibrate.
*/

#include <MPU6050.h>
#include <Wire.h>

MPU6050 mpu;

// ── TIMING ──────────────────────────────────────────────
const int sustainMs    = 6;    // lowered: catch sharper/faster strikes
const int jerkSettleMs = 20;
const int lockoutMs    = 180;  // hard backup lock after each kick
const int plateauMs    = 3;    // force plateau = impact peak → fire
const int settleMs     = 30;   // COOLDOWN: force must stay low this long before new detection

// ── THRESHOLDS ──────────────────────────────────────────
const long downThreshold    = 4000;   // lowered for better sensitivity (~0.24g)
const long immediateFire    = 9000;   // strong hit → fire instantly, zero sustain delay
const long upResetThreshold = 2000;
const long violentJerk      = 20000;  // accidental drops or table bumps — ignore
const long confirmRise      = 300;    // fallback: force dropped this much from peak → fire

// ── STATE MACHINE ───────────────────────────────────────
enum State { IDLE, DETECTING, TRACKING, JERK_SETTLE, COOLDOWN };
State state = IDLE;

long          baseline[3]  = {0, 0, 0};
long          troughVal    = 0;
long          troughPeak   = 0;
unsigned long stateStart   = 0;
unsigned long troughTime   = 0;
unsigned long lastKickTime = 0;
unsigned long settleStart  = 0;

// ── CALIBRATION ─────────────────────────────────────────
void calibrate() {
  Serial.println("CALIBRATING");
  long ax = 0, ay = 0, az = 0;
  for (int i = 0; i < 200; i++) {
    int16_t x, y, z;
    mpu.getAcceleration(&x, &y, &z);
    ax += x; ay += y; az += z;
    delay(5);
  }
  baseline[0] = ax / 200;
  baseline[1] = ay / 200;
  baseline[2] = az / 200;
  state = IDLE;
  Serial.println("READY");
}

// float sqrtf is 3-4x faster than double sqrt on AVR (no FPU)
long accelDelta() {
  int16_t x, y, z;
  mpu.getAcceleration(&x, &y, &z);
  float dx = (float)x - baseline[0];
  float dy = (float)y - baseline[1];
  float dz = (float)z - baseline[2];
  return (long)sqrtf(dx*dx + dy*dy + dz*dz);
}

void fireKick() {
  Serial.println("KICK");
  lastKickTime = millis();
  troughVal    = 0;
  troughPeak   = 0;
  settleStart  = millis();
  state        = COOLDOWN;  // wait for foot to fully settle — prevents return-stroke re-trigger
}

// ── SETUP ───────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  Wire.begin();
  mpu.initialize();
  if (!mpu.testConnection()) {
    Serial.println("ERROR: MPU6050 not found — check wiring");
    while (true) delay(1000);
  }
  mpu.setFullScaleAccelRange(MPU6050_ACCEL_FS_2);
  calibrate();
}

// ── MAIN LOOP ───────────────────────────────────────────
void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'R' || c == 'r') calibrate();
  }

  unsigned long now   = millis();
  long          delta = accelDelta();

  if ((long)(now - lastKickTime) < lockoutMs) return;

  switch (state) {

    // ── waiting for a strike ──────────────────────────
    case IDLE:
      if (delta > violentJerk) {
        // Accidental drop/bump — cooldown without firing
        settleStart = now;
        state = COOLDOWN;
      } else if (delta > immediateFire) {
        // Strong definite kick — fire with zero delay
        fireKick();
      } else if (delta > downThreshold) {
        // Moderate kick — verify with sustain filter
        troughVal = troughPeak = delta;
        troughTime = stateStart = now;
        state = DETECTING;
      }
      break;

    // ── confirm it's a real strike, not noise ─────────
    case DETECTING:
      if (delta < upResetThreshold) { state = IDLE; break; }
      if (delta > troughVal) { troughVal = troughPeak = delta; troughTime = now; }
      if ((long)(now - stateStart) >= sustainMs) state = TRACKING;
      break;

    // ── fire at exact impact peak ─────────────────────
    case TRACKING:
      if (delta > troughVal) {
        // Force still growing — foot still coming down
        troughVal = troughPeak = delta;
        troughTime = now;
      } else {
        // Force stopped growing → impact peak reached
        if ((long)(now - troughTime) >= plateauMs) { fireKick(); break; }
        if (troughPeak - delta > confirmRise)       { fireKick(); break; }
      }
      if (delta < upResetThreshold) {
        if (troughPeak > downThreshold) fireKick();
        else state = IDLE;
      }
      break;

    // ── wait for foot to fully rest ───────────────────
    // Prevents return-stroke and post-impact ringing from re-triggering
    case COOLDOWN:
      if (delta >= upResetThreshold) {
        settleStart = now;            // still moving — keep waiting
      } else if ((long)(now - settleStart) >= settleMs) {
        state = IDLE;                 // truly at rest — ready for next kick
      }
      break;

    // ── post-violent-jerk settle ──────────────────────
    case JERK_SETTLE:
      if ((long)(now - stateStart) >= jerkSettleMs) {
        settleStart = now;
        state = COOLDOWN;
      }
      break;
  }
}
