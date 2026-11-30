
#define BUZZER_PIN D5

void setup() {
  Serial.begin(115200);

  pinMode(BUZZER_PIN, OUTPUT);

  Serial.println("SAFEHALO CONTINUOUS ALARM");
  Serial.println("Frequency: 5000 Hz");
  Serial.println("Alarm is ON!");

  tone(BUZZER_PIN, 5000);
}

void loop() {
  // Keep the 5000 Hz tone running.
}
