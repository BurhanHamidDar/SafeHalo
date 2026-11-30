
#include <Wire.h>
#include <Adafruit_BME280.h>
#include <math.h>

// ==========================================
// SAFEHALO - INTEGRATED SENSOR TEST
// NodeMCU ESP8266
// BME280 + MPU6050
// ==========================================

Adafruit_BME280 bme;

#define MPU_ADDRESS_1 0x68
#define MPU_ADDRESS_2 0x69

uint8_t mpuAddress = MPU_ADDRESS_1;

bool bmeReady = false;
bool mpuReady = false;

// ---------- MPU6050 FUNCTIONS ----------

void writeMPURegister(uint8_t reg, uint8_t value) {
  Wire.beginTransmission(mpuAddress);
  Wire.write(reg);
  Wire.write(value);
  Wire.endTransmission();
}

bool readMPUData(int16_t &ax, int16_t &ay, int16_t &az,
                 int16_t &gx, int16_t &gy, int16_t &gz) {

  Wire.beginTransmission(mpuAddress);
  Wire.write(0x3B);
  
  if (Wire.endTransmission(false) != 0) {
    return false;
  }

  uint8_t received = Wire.requestFrom(mpuAddress, (uint8_t)14);

  if (received != 14) {
    return false;
  }

  ax = (int16_t)((Wire.read() << 8) | Wire.read());
  ay = (int16_t)((Wire.read() << 8) | Wire.read());
  az = (int16_t)((Wire.read() << 8) | Wire.read());

  // Skip temperature registers
  Wire.read();
  Wire.read();

  gx = (int16_t)((Wire.read() << 8) | Wire.read());
  gy = (int16_t)((Wire.read() << 8) | Wire.read());
  gz = (int16_t)((Wire.read() << 8) | Wire.read());

  return true;
}

// ---------- SETUP ----------

void setup() {
  Serial.begin(115200);
  delay(1500);

  Wire.begin(D2, D1);
  Wire.setClock(100000);

  Serial.println();
  Serial.println("==================================");
  Serial.println("       SAFEHALO SENSOR SYSTEM");
  Serial.println("==================================");

  // Detect BME280
  if (bme.begin(0x76, &Wire)) {
    bmeReady = true;
    Serial.println("[OK] BME280 detected at 0x76");
  }
  else if (bme.begin(0x77, &Wire)) {
    bmeReady = true;
    Serial.println("[OK] BME280 detected at 0x77");
  }
  else {
    Serial.println("[ERROR] BME280 initialization failed");
  }

  // Detect MPU6050
  Wire.beginTransmission(MPU_ADDRESS_1);
  if (Wire.endTransmission() == 0) {
    mpuAddress = MPU_ADDRESS_1;
    mpuReady = true;
  }
  else {
    Wire.beginTransmission(MPU_ADDRESS_2);
    if (Wire.endTransmission() == 0) {
      mpuAddress = MPU_ADDRESS_2;
      mpuReady = true;
    }
  }

  if (mpuReady) {
    // Wake up MPU6050
    writeMPURegister(0x6B, 0x00);

    // Accelerometer: +/- 2g
    writeMPURegister(0x1C, 0x00);

    // Gyroscope: +/- 250 degrees/second
    writeMPURegister(0x1B, 0x00);

    delay(100);

    Serial.print("[OK] MPU6050 detected at 0x");
    Serial.println(mpuAddress, HEX);
  }
  else {
    Serial.println("[ERROR] MPU6050 not detected");
  }

  Serial.println("----------------------------------");
  Serial.println("Integrated sensor test starting...");
  Serial.println("----------------------------------");
}

// ---------- MAIN LOOP ----------

void loop() {

  Serial.println();
  Serial.println("========== SAFEHALO DATA ==========");

  // BME280 readings
  if (bmeReady) {
    Serial.println("\n[ENVIRONMENTAL DATA]");

    Serial.print("Temperature: ");
    Serial.print(bme.readTemperature());
    Serial.println(" C");

    Serial.print("Humidity: ");
    Serial.print(bme.readHumidity());
    Serial.println(" %");

    Serial.print("Pressure: ");
    Serial.print(bme.readPressure() / 100.0F);
    Serial.println(" hPa");
  }

  // MPU6050 readings
  if (mpuReady) {
    int16_t ax, ay, az;
    int16_t gx, gy, gz;

    if (readMPUData(ax, ay, az, gx, gy, gz)) {

      // Convert raw readings into physical units
      float accelX = ax / 16384.0;
      float accelY = ay / 16384.0;
      float accelZ = az / 16384.0;

      float gyroX = gx / 131.0;
      float gyroY = gy / 131.0;
      float gyroZ = gz / 131.0;

      float totalAcceleration = sqrt(
        accelX * accelX +
        accelY * accelY +
        accelZ * accelZ
      );

      Serial.println("\n[MOVEMENT DATA]");

      Serial.print("Acceleration X: ");
      Serial.print(accelX, 2);
      Serial.println(" g");

      Serial.print("Acceleration Y: ");
      Serial.print(accelY, 2);
      Serial.println(" g");

      Serial.print("Acceleration Z: ");
      Serial.print(accelZ, 2);
      Serial.println(" g");

      Serial.print("Total Acceleration: ");
      Serial.print(totalAcceleration, 2);
      Serial.println(" g");

      Serial.println("\n[GYROSCOPE DATA]");

      Serial.print("Rotation X: ");
      Serial.print(gyroX, 2);
      Serial.println(" deg/s");

      Serial.print("Rotation Y: ");
      Serial.print(gyroY, 2);
      Serial.println(" deg/s");

      Serial.print("Rotation Z: ");
      Serial.print(gyroZ, 2);
      Serial.println(" deg/s");
    }
    else {
      Serial.println("[ERROR] Failed to read MPU6050 data");
    }
  }

  Serial.println("==================================");

  delay(1000);
}
