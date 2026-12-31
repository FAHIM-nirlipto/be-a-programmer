---
id: electronics-cheatsheet
title: Electronics Cheat Sheet
category: cheatsheet
tracks: [electronics]
languages: [text, python]
summary: Safety rules, formulas, resistor colour code, E12 values, RC times, diodes, transistors, op-amps, logic gates and microcontroller pins for battery and USB projects.
---

# Electronics Cheat Sheet

For projects with batteries or USB, 12 V DC at the most. Values such as 0.7 V are typical; the datasheet of your part decides.

## 1. Safety first

* **Batteries or USB only, at most 12 V DC.** Never open, wire or measure anything connected to the mains: no sockets, fans, IPS or
  adapters, not even after unplugging. Capacitors inside can stay charged.
* Remove the battery before you change the wiring. Look over the circuit before you put it back.
* Never short a battery, least of all a lithium cell. Use a proper charger, and never use a swollen or damaged cell.
* Electrolytic capacitors: the stripe is minus. The wrong way round they can burst.
* Hot part or strange smell: disconnect first, think later.
* Somebody gets a mains shock: do not touch the person, switch off the power, call 999 in Bangladesh.

| Measure | Meter connection | Circuit | Red lead |
|---|---|---|---|
| Voltage | across the part | on | V socket |
| Current | in the gap of the opened circuit | on | mA socket, afterwards back to V |
| Resistance | across the part | **off**, one leg out | V/Ω socket |

A meter in the mA socket held across a battery is a short circuit.

## 2. Units

| Prefix | Factor | Example |
|---|---|---|
| M (mega) | 1,000,000 | 1 MΩ = 1,000,000 Ω |
| k (kilo) | 1,000 | 4.7 kΩ = 4,700 Ω |
| m (milli) | 0.001 | 20 mA = 0.02 A |
| µ (micro) | 0.000001 | 100 µF = 0.0001 F |
| n (nano) | 0.000000001 | 100 nF = 0.1 µF |
| p (pico) | 0.000000000001 | 1,000 pF = 1 nF |

Three short cuts: V / kΩ = mA. kΩ x µF = ms. V x mA = mW.

## 3. Basic formulas

| Topic | Formula |
|---|---|
| Charge | Q = I x t |
| Ohm's law | V = I x R, I = V / R, R = V / I |
| Power | P = V x I = I x I x R = V x V / R |
| Series | R = R1 + R2 + ... |
| Parallel | 1/R = 1/R1 + 1/R2 + ...; two resistors: R1 x R2 / (R1 + R2) |
| Voltage divider | Vout = Vin x R2 / (R1 + R2), R2 between output and ground |
| Current divider | I1 = I x R2 / (R1 + R2) |
| Kirchhoff | currents into a node: sum 0; voltages around a loop: sum 0 |
| Thevenin | Vth = open voltage; Rth = (Vth - Vload) / Iload |

* V is always the voltage across that one part.
* Use a resistor at no more than half its rating: 125 mW for a 0.25 W type.
* A divider is good for signals only. The load should be at least ten times R2.

## 4. Resistor colour code

| Colour | Digit | Multiplier | Tolerance |
|---|---|---|---|
| black | 0 | x1 | |
| brown | 1 | x10 | 1 % |
| red | 2 | x100 | 2 % |
| orange | 3 | x1,000 | |
| yellow | 4 | x10,000 | |
| green | 5 | x100,000 | |
| blue | 6 | x1,000,000 | |
| violet | 7 | x10,000,000 | |
| grey | 8 | | |
| white | 9 | | |
| gold | | x0.1 | 5 % |
| silver | | x0.01 | 10 % |

**4 bands:** digit, digit, multiplier, tolerance. **5 bands:** digit, digit, digit, multiplier, tolerance. The table leaves out rare
uses. If in doubt, measure.

| Value | 4 bands | 5 bands (1 %) |
|---|---|---|
| 220 Ω | red red brown gold | red red black black brown |
| 330 Ω | orange orange brown gold | orange orange black black brown |
| 1 kΩ | brown black red gold | brown black black brown brown |
| 4.7 kΩ | yellow violet red gold | yellow violet black brown brown |
| 10 kΩ | brown black orange gold | brown black black red brown |

**E12 series:** 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82, then the same digits times 10, 100 and so on.

## 5. LED resistor

```text
R = (supply - forward voltage) / current          then the next LARGER E12 value
```

For about 10 mA, with 2 V for red and 3 V for blue or white:

| Supply | Red: R, real current | Blue or white: R, real current |
|---|---|---|
| 3.3 V | 150 Ω, 8.7 mA | hardly any voltage left for the resistor: use 5 V |
| 5 V | 330 Ω, 9.1 mA | 220 Ω, 9.1 mA |
| 9 V | 820 Ω, 8.5 mA | 680 Ω, 8.8 mA |
| 12 V | 1 kΩ, 10.0 mA | 1 kΩ, 9.0 mA |

```python
E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]

def led_resistor(supply, forward, milliamps):
    ideal = (supply - forward) / milliamps * 1000
    for factor in (1, 10, 100, 1000):
        for digits in E12:
            if digits * factor >= ideal:
                return digits * factor

print(led_resistor(5, 2, 10), led_resistor(9, 2, 10))
```

It prints `330 820`.

## 6. Capacitors, coils, filters

| Topic | Capacitor | Inductor |
|---|---|---|
| Cannot jump | voltage | current |
| For steady DC | open gap | wire |
| Stored energy | C x V x V / 2 | L x I x I / 2 |
| Time constant | R x C | L / R |
| Reactance | 1 / (2 x π x f x C), falls with f | 2 x π x f x L, rises with f |
| Combining | **parallel adds** | series adds |

| Time | Charged to | Discharged to |
|---|---|---|
| 1 τ | 63.2 % | 36.8 % |
| 2 τ | 86.5 % | 13.5 % |
| 3 τ | 95.0 % | 5.0 % |
| 4 τ | 98.2 % | 1.8 % |
| 5 τ | 99.3 % | 0.7 % |

```text
charging     v(t) = V x (1 - e^(-t/tau))         discharging   v(t) = V x e^(-t/tau)
RC cutoff    fc = 1 / (2 x pi x R x C)           1 kilo-ohm with 1 uF, or 10 kilo-ohm with 100 nF: 159 Hz
sine wave    Vrms = Vp / 1.414                   T = 1 / f
decibel      20 x log10(Vout / Vin)              at fc: 70.7 %, that is -3 dB
```

Low-pass: output across the capacitor. High-pass: output across the resistor.

## 7. Diodes, transistors, op-amps

| Part | Remember |
|---|---|
| Diode | ring = cathode; about 0.7 V silicon, 0.2 to 0.5 V Schottky; does not limit the current |
| Zener | works backwards, with a series resistor, for small currents |
| Bridge | the current passes two diodes: about 1.4 V are lost |
| Ripple | about I / (f x C) |
| Linear regulator | heat = (input - output) x current; a 7805 needs 2 to 2.5 V more at the input |
| NPN as a switch | IB = IC / 10, R = (pin voltage - 0.7 V) / IB, next **smaller** value, then check the pin limit |
| N-channel MOSFET | RDS(on) must be specified at **your** gate voltage, not only VGS(th); heat = I x I x RDS(on) |
| Coil, motor, relay | flyback diode, cathode at the positive supply |
| Op-amp, non-inverting | Vout = Vin x (1 + Rf / Rg) |
| Op-amp, inverting | Vout = -Vin x Rf / Rin; on a single supply around a reference in the middle |
| Op-amp without feedback | comparator: + higher gives high |

## 8. Logic

| A | B | AND | OR | XOR | NAND | NOR |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 |

```text
A·B + A·B' = A        A + A·B = A        (A·B)' = A' + B'        (A + B)' = A'·B'
K-map      columns in the order 00 01 11 10; groups of 1, 2, 4, 8, 16; the edges are neighbours
74HC, 5 V  1 from about 3.5 V, 0 below about 1.5 V; tie unused inputs to 0 V or the supply
flip-flop  takes over D only at the clock edge
clock      period >= flip-flop delay + logic delay + setup time
```

## 9. Microcontroller

| Topic | Rule |
|---|---|
| Arduino Uno pin | 5 V, plan with at most 20 mA |
| ESP32 pin | 3.3 V; never connect 5 V directly, use a divider or a level shifter |
| Button | pull-up: open = 1, pressed = 0; debounce it |
| ADC | voltage = raw x reference / steps; 10 bits and 5 V: 1024 steps of 4.9 mV |
| PWM | average = duty cycle x supply |
| UART | TX to RX, same baud rate |
| I2C | SDA and SCL with pull-ups, each address once |
| SPI | SCK, MOSI, MISO and one CS per device |
| Motor, relay | transistor, flyback diode, separate battery supply, grounds connected |

## 10. It does not work

1. Is the supply voltage there, measured at the part itself?
2. Are all grounds connected?
3. Are LED, diode, capacitor and chip the right way round?
4. Are both legs in the same breadboard row, or is the long rail interrupted in the middle?
5. Measure from the supply towards the load. Between the last right value and the first wrong one lies the fault.
