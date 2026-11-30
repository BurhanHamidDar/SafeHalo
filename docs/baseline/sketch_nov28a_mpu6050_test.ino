
#include <Wire.h>

uint8_t mpuAddress = 0;

bool writeRegister(uint8_t reg, uint8_t value) {
  Wire.beginTransmission(mpuAddress);
  Wire.write(reg);
  Wire.write(value);
  return Wire.endTransmission() == 0;
}

bool readData(uint8_t reg, uint8_t count) {
  Wire.beginTransmission(mpuAddress);
  Wire.write(reg);

  if (Wire.endTransmission(false) != 0) {
    return false;
  }

  if (Wire.requestFrom(mpuAddress, count) != count) {
    return false;
  }

  return true;
}

int16_t read16() {
  uint8_t highByte = Wire.read();
  uint8_t lowByte = Wire.read();

  return (int16_t)((highByte << 8) | lowByte);
}

void setup() {
  Serial.begin(115200);
  delay(1000);

  Wire.begin(D2, D1);
  Wire.setClock(100000);

  Serial.println("\n================================");
  Serial.println("       SAFEHALO MPU6050 TEST");
  Serial.println("================================");

  // Find MPU6050 at 0x68 or 0x69
  for (uint8_t address : {0x68, 0x69}) {
    Wire.beginTransmission(address);

    if (Wire.endTransmission() == 0) {
      mpuAddress = address;
      break;
    }
  }

  if (mpuAddress == 0) {
    Serial.println("ERROR: MPU6050 not detected!");
    while (1) delay(1000);
  }

  Serial.print("Device address: 0x");
  Serial.println(mpuAddress, HEX);

  // Read WHO_AM_I register
  if (!readData(0x75, 1)) {
    Serial.println("ERROR: Cannot read chip ID!");
    while (1) delay(1000);
  }

  uint8_t chipID = Wire.read();

  Serial.print("Chip ID: 0x");
  Serial.println(chipID, HEX);

  // Wake up MPU6050
  if (!writeRegister(0x6B, 0x00)) {
    Serial.println("ERROR: Cannot initialize sensor!");
    while (1) delay(1000);
  }

  delay(100);

  Serial.println("Sensor initialized successfully!");
  Serial.println("Accelerometer and gyroscope data:");
}

void loop() {
  if (!readData(0x3B, 14)) {
    Serial.println("ERROR: Reading sensor data failed!");
    delay(1000);
    return;
  }

  int16_t ax = read16();
  int16_t ay = read16();
  int16_t az = read16();
  int16_t tempRaw = read16();
  int16_t gx = read16();
  int16_t gy = read16();
  int16_t gz = read16();

  Serial.println("\n--- MPU6050 LIVE DATA ---");

  Serial.print("Acceleration X: ");
  Serial.print(ax / 16384.0);
  Serial.println(" g");

  Serial.print("Acceleration Y: ");
  Serial.print(ay / 16384.0);
  Serial.println(" g");

  Serial.print("Acceleration Z: ");
  Serial.print(az / 16384.0);
  Serial.println(" g");

  Serial.print("Temperature: ");
  Serial.print(tempRaw / 340.0 + 36.53);
  Serial.println(" C");

  Serial.print("Gyroscope X: ");
  Serial.print(gx / 131.0);
  Serial.println(" deg/s");

  Serial.print("Gyroscope Y: ");
  Serial.print(gy / 131.0);
  Serial.println(" deg/s");

  Serial.print("Gyroscope Z: ");
  Serial.print(gz / 131.0);
  Serial.println(" deg/s");

  Serial.println("-------------------------");

  delay(500);
}
