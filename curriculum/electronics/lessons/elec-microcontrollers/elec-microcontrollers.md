---
id: elec-microcontrollers
title: Microcontrollers and Sensors
module: elec-microcontrollers
order: 1
difficulty: intermediate
minutes: 60
language: python
prerequisites: [elec-sequential]
objectives:
  - Use GPIO pins as input and output, with pull-ups and within their voltage and current limits.
  - Convert an ADC value into a voltage and a physical quantity, and judge its resolution.
  - Control power with PWM and choose between UART, I2C and SPI.
  - Write a control loop with hysteresis and a safe reaction to a broken sensor, and test it without hardware.
challenges: [elec-microcontrollers-ch-fan-controller, elec-microcontrollers-ch-five-volt-echo]
quiz:
  - type: choice
    question: A button connects a pin to 0 V, and the pin uses its internal pull-up. What does the program read while the button is pressed?
    options:
      - "1, because the button is active"
      - "0, because the button connects the pin to 0 V"
      - "A random value, because the resistor is inside the chip"
      - "The supply voltage in millivolts"
    answer: 1
    explanation: The pull-up holds the open pin at 1. Pressing connects it to 0 V, so the logic is inverted. This is called active low.
  - type: output
    question: A 10-bit ADC measures against 5 V. What does this print for the raw value 512?
    code: |
      raw = 512
      print(raw * 5000 / 1024, "mV")
    answer: "2500.0 mV"
    explanation: 512 is half of the 1024 steps, so the voltage is half of 5000 mV.
  - type: output
    question: A PWM output has 8 bits (0 to 255) and switches 5 V. What does this print for the average voltage?
    code: |
      value = 51
      duty = value / 255
      print(f"{duty:.0%} {5 * duty:.2f} V")
    answer: "20% 1.00 V"
    explanation: The pin is at 5 V for 20 percent of the time and at 0 V for the rest. The average is 1 V, but the pin never really shows 1 V.
  - type: choice
    question: Why does an I2C bus need pull-up resistors?
    options:
      - "Because the devices can only pull the lines to 0 and need something that returns them to 1"
      - "Because the resistors store the address of each device"
      - "Because they supply the sensors with current"
      - "Because without them the clock would be too fast"
    answer: 0
    explanation: I2C outputs are open drain. Nobody drives a 1, so two devices can never fight each other. The resistor makes the 1.
  - type: choice
    question: A sensor module gives a 5 V signal. Your microcontroller works with 3.3 V, and its datasheet does not mention 5 V tolerance. What do you do?
    options:
      - "Connect it directly, because the input takes almost no current"
      - "Turn on the internal pull-up to protect the pin"
      - "Read the pin only for a very short time"
      - "Reduce the signal with a voltage divider or a level shifter"
    answer: 3
    explanation: The voltage limit of the pin counts, and not only the current. Too much voltage flows through the protection diodes into the chip and can damage it.
  - type: output
    question: A serial connection with 9600 baud sends 10 bits per byte (start, 8 data, stop). How long does a message of 48 bytes take?
    code: |
      baud = 9600
      message = 48
      print(message * 10 / baud * 1000, "ms")
    answer: "50.0 ms"
    explanation: 480 bits at 9600 bits per second take 0.05 s, that is 50 ms.
  - type: choice
    question: The wire of a temperature sensor breaks, and the program reads -50 degrees. The controller should cool a battery box. What is a safe design?
    options:
      - "Use the value, because the sensor knows best"
      - "Switch the fan off, because it is very cold"
      - "Detect that the value is impossible, report a fault and go to the safe state, here fan on"
      - "Restart the microcontroller until the value is correct"
    answer: 2
    explanation: Values outside the range of the sensor are not measurements. You decide in advance what is the safe state when the information is missing.
exercise:
  prompt: >
    A TMP36 sensor gives 500 mV at 0 degrees and 10 mV more per degree. The ADC has 10 bits and measures against 3300 mV. For the raw
    value 240 the program should print `27.3 C`. It treats the ADC like one that measures against 5 V. Fix it.
  language: python
  starter: |
    raw = 240
    millivolt = raw * 5000 / 1024
    celsius = (millivolt - 500) / 10
    print(f"{celsius:.1f} C")
  expectedOutput: "27.3 C"
  hint: The highest raw value belongs to the reference voltage. Which reference voltage does this ADC have?
  solution: |
    raw = 240
    millivolt = raw * 3300 / 1024
    celsius = (millivolt - 500) / 10
    print(f"{celsius:.1f} C")
---

## Why it matters

A washing machine, a rice cooker, a solar charge controller, an air quality station: all contain a small computer that does one job for years. Such a **microcontroller** costs little
and brings together everything from this track. It measures voltages, drives transistors and calculates with gates and flip-flops, and you write the program. The difference to a web server: a wrong line can overheat a part, and
nobody is there to press "restart".

## The simple explanation

A microcontroller contains a processor, some RAM, flash memory for the program and many **peripherals** in one chip. A board such as the Arduino Uno (5 V) or the ESP32 (3.3 V) adds a USB connection and a
voltage regulator.

* **GPIO** (general purpose input/output). As an output, a pin is 0 or 1 and delivers a few milliamperes. For the Arduino Uno, plan with at most 20 mA per pin. As an input it only listens. An
  open input picks up noise, so a **pull-up** resistor holds it at 1. Many chips have one inside, typically 20 to 50 kilo-ohm.
* **ADC** (analogue-to-digital converter). It measures a voltage in steps. With 10 bits and 5 V there are 1024 steps of 4.9 mV.
* **PWM** (pulse width modulation). The pin switches quickly between 0 and 1. The share of time at 1 is the **duty cycle**. A motor or an LED feels the average.
* **Timers and interrupts.** A timer counts clock edges in the background. An interrupt calls a short function when something happens.

Digital sensors send finished numbers over a **bus**:

| Bus | Wires (plus 0 V) | Good for | Watch out |
|---|---|---|---|
| UART | TX, RX | GPS, debugging, two partners | cross TX and RX, same baud rate |
| I2C | SDA, SCL | many slow sensors on two wires | pull-ups, each address only once |
| SPI | SCK, MOSI, MISO, one CS per device | displays, SD cards, fast data | more pins |

Every program has the same shape: `setup` runs once, then `loop` runs forever: **read, decide, act**.

## Real-world analogy

Think of a night guard. He has a fixed round (the loop). He looks at the thermometer (ADC), listens to the bell (input) and opens the valve (output). He does not
stand still for an hour to wait for one thing, because he would miss everything else. A good guard also knows what to do when the thermometer is broken: he does not
believe "minus 50 degrees", he reports it and chooses the safe side.

## Visual explanation

```text
 BUTTON WITH PULL-UP                       ANALOGUE SENSOR AND FAN

      3.3 V or 5 V                          +5 V ----+
           |                                         |
       [pull-up]  often inside the chip           [TMP36]---- A0 (ADC)
           |                                         |
           +------- pin                      0 V ----+
           |
         button                              pin 9 (PWM) ---[220]--- gate of a MOSFET
           |                                 fan with its own supply and a flyback diode,
          0 V                                all grounds connected (see the lesson on transistors)

 open: pin = 1     pressed: pin = 0
```

```text
 PWM, 25 % duty cycle             PWM, 75 % duty cycle

 5 V  ##      ##      ##         5 V  ######  ######  ######
 0 V    ______  ______  ______   0 V        __      __      __

 average = 0.25 x 5 V = 1.25 V   average = 0.75 x 5 V = 3.75 V
```

## Code example

By hand: a TMP36 temperature sensor gives 500 mV at 0 degrees Celsius and 10 mV more per degree. The 10-bit ADC measures against 5 V and returns 163.

```text
voltage        163 x 5000 mV / 1024    = 795.9 mV
temperature    (795.9 - 500) / 10      = 29.6 degrees
one step       5000 / 1024 = 4.88 mV   = 0.49 degrees
```

So the last digit of the temperature is not reliable. The Arduino program (C++) for a fan controller:

```cpp norun
const int SENSOR = A0, BUTTON = 2, FAN = 9;     // FAN: gate of a logic-level MOSFET
bool fanOn = false;
unsigned long last = 0;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);                // pressed = LOW
  pinMode(FAN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (millis() - last < 1000) return;           // once per second, without delay()
  last = millis();

  float mv = analogRead(SENSOR) * 5000.0 / 1024;
  float temp = (mv - 500) / 10;
  bool broken = temp < -40 || temp > 125;       // outside the range of the sensor

  if (broken || temp >= 30) fanOn = true;
  else if (temp <= 27) fanOn = false;           // between 27 and 30: no change

  bool test = digitalRead(BUTTON) == LOW;       // hold the button to test the fan
  analogWrite(FAN, (fanOn || test) ? 255 : 0);
  Serial.println(broken ? "FAULT" : String(temp, 1));
}
```

The decision part contains no hardware, so we can test it in Python with invented readings, before anything gets hot:

```python
def to_celsius(raw, vref_mv=5000, steps=1024):
    return (raw * vref_mv / steps - 500) / 10

def decide(temp, fan_on):
    if temp < -40 or temp > 125:
        return True, "FAULT"
    if temp >= 30:
        return True, "ok"
    if temp <= 27:
        return False, "ok"
    return fan_on, "ok"

fan = False
for raw in (150, 160, 163, 165, 160, 158, 156, 0, 150):
    temp = to_celsius(raw)
    fan, status = decide(temp, fan)
    print(f"raw {raw:4}  {temp:6.1f} C  fan {'on ' if fan else 'off'}  {status}")
```

Output:

```text
raw  150    23.2 C  fan off  ok
raw  160    28.1 C  fan off  ok
raw  163    29.6 C  fan off  ok
raw  165    30.6 C  fan on   ok
raw  160    28.1 C  fan on   ok
raw  158    27.1 C  fan on   ok
raw  156    26.2 C  fan off  ok
raw    0   -50.0 C  fan on   FAULT
raw  150    23.2 C  fan off  ok
```

## Step-by-step walkthrough

1. `INPUT_PULLUP` switches on the internal resistor. The button goes from the pin to 0 V, and pressed means `LOW`.
2. `millis()` returns the milliseconds since the start. The comparison lets the loop pass quickly, so it could do other work. `delay(1000)` would block everything.
3. `5000.0` is written with a decimal point on purpose. On the Uno an `int` has only 16 bits. 163 x 5000 does not fit into it and would silently give nonsense.
4. The two limits 30 and 27 are **hysteresis**. At 28.1 degrees the fan is off at first and later on: the history decides.
5. The raw value 0 would be -50 degrees. This cannot be a TMP36 reading, because its range is -40 to 125 degrees. The program reports `FAULT` and switches the fan on, because cooling is the safe side here.
6. `analogWrite` sets the duty cycle from 0 to 255. The pin drives only the gate of the MOSFET.
7. In Python we could test nine situations in a second, including the broken wire. With real hardware you would need a freezer and a hair dryer.

## Another worked example

A digital sensor such as the TMP102 does the conversion itself. It works with 1.4 to 3.6 V, so it belongs on 3.3 V and never on 5 V. Over I2C it sends two bytes. The upper 12 bits are the temperature in steps of
0.0625 degrees, and negative values use two's complement.

```text
bytes 0x19 0x00  ->  0001 1001 0000 (0000)  ->  0x190 = 400  ->  400 x 0.0625 = 25.0 degrees
```

```python
def decode(high, low):
    value = (high << 8 | low) >> 4          # join 16 bits, drop the 4 unused ones
    if value & 0x800:                       # the highest of the 12 bits is the sign
        value -= 0x1000
    return value * 0.0625

for high, low in [(0x19, 0x00), (0x1B, 0x80), (0xFF, 0x60), (0xE7, 0x00)]:
    print(f"0x{high:02X} 0x{low:02X} -> {decode(high, low)} C")

# How long does a text line take on the serial port? 1 start + 8 data + 1 stop bit
line = "temp=25.0;fan=0\n"
for baud in (9600, 115200):
    print(baud, "baud:", round(len(line) * 10 / baud * 1000, 2), "ms")
```

What is new here:

* The results are `25.0`, `27.5`, `-0.625` and `-25.0`. Without the sign step, -25 degrees would be read as 231 degrees.
* `high << 8 | low` joins two bytes. If you swap them, you get a plausible-looking but wrong number. The datasheet says which byte comes first.
* The 16 characters take `16.67 ms` at 9600 baud and `1.39 ms` at 115200. Printing a lot in every loop slows your program.
* Compared with the TMP36, a step is 0.0625 instead of 0.49 degrees. But a fine **resolution** is not the same as **accuracy**: read both in the datasheet.

## Common mistakes

* **5 V on a 3.3 V pin.** Use a divider or a level shifter. An ESP32 pin, for example, is not made for 5 V.
* **Driving a motor or relay directly from a pin.** You need a transistor, a flyback diode and a separate supply.
* **Leaving an input open.** The program then "sees" button presses that never happened.
* **Using `delay()` everywhere.** While waiting, the program does not notice a button or an alarm.
* **Dividing whole numbers.** In C++ `raw / 1024 * 5000` gives 0 for every raw value below 1024. Multiply first and use a type that is large enough.
* **Believing every value.** Check the range, and decide what happens when a sensor fails.
* **Wrong pin numbers or a turned sensor.** A TMP36 connected the wrong way round gets very hot. Disconnect the USB cable before you change wires.
* **Switching mains devices.** That is work for a qualified electrician and a certified device. Practise with low-voltage loads.

## Try it yourself

1. **Resolution.** A 12-bit ADC measures against 3.3 V. How large is one step, and how many degrees is that for a TMP36? *Expected:* `0.81 mV`, `0.08` degrees.
2. **PWM.** Which `analogWrite` value gives an average of 2 V on a 5 V pin? *Expected:* `102`, a duty cycle of 40 percent.
3. **Battery life.** A sensor node takes 20 mA for 1 second in every minute and 0.05 mA for the other 59 seconds. How long does a 2000 mAh battery last in theory?
   *Expected:* average `0.38 mA`, about `218` days.

The third drill shows why battery devices sleep most of the time. In practice the battery also loses charge by itself, so plan with less.

## Mini assignment

Build a comfort monitor with an Arduino-compatible board on USB, or with a free online simulator:

1. Connect a TMP36, a button with pull-up and two LEDs (green and red), each with its own 330 ohm resistor. Check the pins of the TMP36 in the datasheet before you plug in the USB cable.
2. Write the decision as a function without hardware access and test it in Python with at least eight readings, including a broken sensor.
3. Translate it to C++. Green means normal, red means too hot (with hysteresis), and both blinking means sensor fault.
4. Print one line per second on the serial port. Compare it with a room thermometer.

Submit the schematic, both versions of the function, the test output and three sentences about the difference between measurement and thermometer.

## Summary

* A microcontroller reads, decides and acts in an endless loop.
* Respect the voltage and the current of every pin. Pull-ups give open inputs a defined value.
* ADC: voltage = raw x reference / steps. PWM: average = duty cycle x supply.
* UART connects two partners, I2C many sensors on two wires, SPI is fast.
* Separate the decision from the hardware, and you can test it on your PC.
* You have come from a single battery to a device that measures and acts. Go on with a project of your own: small, documented and safe.
