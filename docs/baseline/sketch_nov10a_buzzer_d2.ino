
#define BUZZER_PIN D2

void setup() {
  pinMode(BUZZER_PIN, OUTPUT);

  tone(BUZZER_PIN, 500);
  delay(400);

  tone(BUZZER_PIN, 1000);
  delay(400);

  tone(BUZZER_PIN, 1500);
  delay(400);

  noTone(BUZZER_PIN);
}

void loop() {
}
