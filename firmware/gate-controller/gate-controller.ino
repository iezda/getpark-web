/*
  GetPark gate controller — Arduino Nano / Uno / ESP32
  Talks to the GetPark bridge over USB serial (115200 baud, one command per line).

  controller → bridge : READY | LOOP1 1|0 | LOOP2 1|0 | HELP | BARRIER OPEN|CLOSED | PONG
  bridge → controller : OPEN | CLOSE | PING | LED G|R|Y|OFF

  Wiring (change the pins below for your board):
    LOOP1  = vehicle detector in front of the barrier (dry contact from loop detector / photo-eye, to GND)
    LOOP2  = vehicle detector under / after the barrier (safety loop)
    HELP   = help push button (to GND)
    LIMIT  = optional "barrier fully up" limit switch (to GND), leave unconnected if not used
    RELAY_OPEN / RELAY_CLOSE = relay module inputs wired to the barrier motor board's OPEN / CLOSE dry-contact terminals
    LED_G / LED_R / LED_Y    = traffic light / status LEDs (via transistor or relay for 12/24 V lamps)

  Safety rules enforced here, independent of the PC:
    - never sends CLOSE while LOOP2 is occupied (anti-crush); the close is delayed until the loop is clear
    - after OPEN, closes automatically AUTO_CLOSE_MS after the vehicle has cleared LOOP2
    - if the PC stops sending PING for HOST_TIMEOUT_MS, the yellow LED blinks (the barrier stays as it is;
      the parking attendant can still use the barrier board's own remote/push buttons)
*/

// Link to the bridge:
//   default        → USB cable (Arduino Nano/Uno, or ESP32 dev board into a USB hub)
//   HOST_UART (ESP32 only) → straight to a Raspberry Pi's GPIO UART, no USB port used (Pi Zero 2 W):
//                    Pi GPIO14/TXD (pin 8) → ESP32 GPIO13 (RX) · Pi GPIO15/RXD (pin 10) ← ESP32 GPIO14 (TX) · GND ↔ GND
//                    bridge config: "controller": { "type": "serial", "port": "/dev/serial0", "baud": 115200 }
// #define HOST_UART

#if defined(ESP32)
  const int PIN_LOOP1 = 32, PIN_LOOP2 = 33, PIN_HELP = 25, PIN_LIMIT = 26;
  const int PIN_RELAY_OPEN = 16, PIN_RELAY_CLOSE = 17, PIN_LED_G = 18, PIN_LED_R = 19, PIN_LED_Y = 21;
#else
  const int PIN_LOOP1 = 2, PIN_LOOP2 = 3, PIN_HELP = 4, PIN_LIMIT = 5;
  const int PIN_RELAY_OPEN = 7, PIN_RELAY_CLOSE = 8, PIN_LED_G = 9, PIN_LED_R = 10, PIN_LED_Y = 11;
#endif

#if defined(ESP32) && defined(HOST_UART)
  #define HOST Serial2
  #define HOST_BEGIN() Serial2.begin(115200, SERIAL_8N1, 13, 14)
#else
  #define HOST Serial
  #define HOST_BEGIN() Serial.begin(115200)
#endif

const bool RELAY_ACTIVE_LOW = true;        // most cheap relay modules switch on with LOW
const unsigned long PULSE_MS = 600;        // dry-contact pulse length for the barrier board
const unsigned long DEBOUNCE_MS = 60;
const unsigned long AUTO_CLOSE_MS = 3000;  // wait after the vehicle has left LOOP2
const unsigned long MAX_OPEN_MS = 60000;   // close anyway if no vehicle passes (only when LOOP2 is clear)
const unsigned long HOST_TIMEOUT_MS = 15000;

struct In { int pin; bool state; bool raw; unsigned long t; const char *name; };
In loop1 = {PIN_LOOP1, false, false, 0, "LOOP1"};
In loop2 = {PIN_LOOP2, false, false, 0, "LOOP2"};
In help  = {PIN_HELP,  false, false, 0, "HELP"};
In limit = {PIN_LIMIT, false, false, 0, "LIMIT"};

bool isOpen = false, closePending = false, vehicleSeen = false;
unsigned long openedAt = 0, loop2ClearAt = 0, lastHost = 0, relayOffAt = 0;
int relayOn = -1;
String line;

void relay(int pin, bool on) { digitalWrite(pin, (on ^ RELAY_ACTIVE_LOW) ? HIGH : LOW); }
void pulse(int pin) { relay(PIN_RELAY_OPEN, false); relay(PIN_RELAY_CLOSE, false); relay(pin, true); relayOn = pin; relayOffAt = millis() + PULSE_MS; }
void led(char c) {
  digitalWrite(PIN_LED_G, c == 'G'); digitalWrite(PIN_LED_R, c == 'R'); digitalWrite(PIN_LED_Y, c == 'Y');
}

void doOpen() {
  pulse(PIN_RELAY_OPEN); isOpen = true; closePending = false; vehicleSeen = false; openedAt = millis(); led('G');
  HOST.println(F("BARRIER OPEN"));
}
void doClose() {
  if (loop2.state) { closePending = true; return; }        // anti-crush: wait until clear
  pulse(PIN_RELAY_CLOSE); isOpen = false; closePending = false; led('R');
  HOST.println(F("BARRIER CLOSED"));
}

bool readIn(In &i) {                                       // returns true when the debounced state changed
  bool r = digitalRead(i.pin) == LOW;                      // inputs are active-low (contact to GND)
  if (r != i.raw) { i.raw = r; i.t = millis(); }
  if (r != i.state && millis() - i.t > DEBOUNCE_MS) { i.state = r; return true; }
  return false;
}

void command(String c) {
  c.trim(); c.toUpperCase();
  lastHost = millis();
  if (c == "OPEN") doOpen();
  else if (c == "CLOSE") doClose();
  else if (c == "PING") HOST.println(F("PONG"));
  else if (c.startsWith("LED ")) { String v = c.substring(4); led(v == "OFF" ? '-' : v.charAt(0)); }
}

void setup() {
  HOST_BEGIN();
  int ins[] = {PIN_LOOP1, PIN_LOOP2, PIN_HELP, PIN_LIMIT};
  for (int p : ins) pinMode(p, INPUT_PULLUP);
  int outs[] = {PIN_RELAY_OPEN, PIN_RELAY_CLOSE, PIN_LED_G, PIN_LED_R, PIN_LED_Y};
  for (int p : outs) pinMode(p, OUTPUT);
  relay(PIN_RELAY_OPEN, false); relay(PIN_RELAY_CLOSE, false); led('R');
  lastHost = millis();
  HOST.println(F("READY"));
}

void loop() {
  unsigned long now = millis();

  while (HOST.available()) {
    char ch = HOST.read();
    if (ch == '\n' || ch == '\r') { if (line.length()) command(line); line = ""; }
    else if (line.length() < 40) line += ch;
  }

  if (relayOn >= 0 && (long)(now - relayOffAt) >= 0) { relay(relayOn, false); relayOn = -1; }

  if (readIn(loop1)) { HOST.print(F("LOOP1 ")); HOST.println(loop1.state ? 1 : 0); }
  if (readIn(loop2)) {
    HOST.print(F("LOOP2 ")); HOST.println(loop2.state ? 1 : 0);
    if (loop2.state) vehicleSeen = true; else loop2ClearAt = now;
  }
  if (readIn(help) && help.state) HOST.println(F("HELP"));
  readIn(limit);

  if (isOpen) {
    if (closePending && !loop2.state) doClose();
    else if (vehicleSeen && !loop2.state && now - loop2ClearAt > AUTO_CLOSE_MS) doClose();
    else if (!vehicleSeen && now - openedAt > MAX_OPEN_MS && !loop2.state && !loop1.state) doClose();
  }

  if (now - lastHost > HOST_TIMEOUT_MS) digitalWrite(PIN_LED_Y, (now / 500) % 2);
}
