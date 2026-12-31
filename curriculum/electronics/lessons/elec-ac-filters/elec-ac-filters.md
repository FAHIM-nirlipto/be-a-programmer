---
id: elec-ac-filters
title: AC Signals and Filters
module: elec-ac-filters
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [elec-capacitors-inductors]
objectives:
  - Describe an alternating signal by frequency, period, peak, peak-to-peak and RMS value.
  - Calculate the reactance of a capacitor or inductor and combine it with a resistor correctly.
  - Design an RC low-pass or high-pass filter for a given cutoff frequency.
  - Read the gain of a filter as a ratio and in decibels.
challenges: [elec-ac-filters-ch-software-low-pass, elec-ac-filters-ch-mystery-filter]
projects: [elec-room-monitor]
quiz:
  - type: choice
    question: The mains in Bangladesh has 50 Hz. How long does one period last?
    options: ["50 ms", "0.2 s", "20 ms", "2 ms"]
    answer: 2
    explanation: "T = 1 / f = 1 / 50 s = 0.02 s = 20 ms."
  - type: choice
    question: A sine wave has a peak of 10 V. What is its RMS value?
    options: ["About 7.07 V", "5 V", "14.1 V", "0 V"]
    answer: 0
    explanation: "For a sine, RMS = peak / square root of 2 = 7.07 V. 0 V is the plain average, and 14.1 V multiplies instead of dividing."
  - type: output
    question: What does this print?
    code: |
      samples = [3, -3, 3, -3]
      mean = sum(samples) / len(samples)
      square = sum(s * s for s in samples) / len(samples)
      print(mean, square ** 0.5)
    answer: "0.0 3.0"
    explanation: The average of an alternating signal is 0. The RMS of a square wave between +3 and -3 equals its peak, because the square is 9 all the time.
  - type: choice
    question: What happens to the reactance of a capacitor when the frequency becomes ten times as high?
    options:
      - "It becomes ten times as large"
      - "It stays the same, because C did not change"
      - "It becomes a hundred times smaller"
      - "It becomes ten times smaller"
    answer: 3
    explanation: "Xc = 1 / (2 pi f C). The frequency is below the line, so the capacitor lets fast changes pass more easily."
  - type: choice
    question: A resistor of 300 Ω and a capacitor with a reactance of 400 Ω are in series. What is the size of the impedance?
    options: ["700 Ω", "500 Ω", "100 Ω", "171 Ω"]
    answer: 1
    explanation: "Resistance and reactance are at a right angle to each other: the root of 300 x 300 + 400 x 400 is 500 ohm."
  - type: output
    question: What does this print?
    code: |
      import math
      for gain in (1, 0.1, 0.01):
          print(round(20 * math.log10(gain)), "dB")
    answer: |
      0 dB
      -20 dB
      -40 dB
    explanation: Each factor of ten in voltage is 20 dB. A gain of 1 is 0 dB, and values below 1 are negative.
  - type: choice
    question: A temperature sensor delivers a slowly changing voltage with fast noise on it. Which circuit helps, and where is the output taken?
    options:
      - "Low-pass, output across the capacitor"
      - "High-pass, output across the resistor"
      - "Low-pass, output across the resistor"
      - "High-pass, output across the capacitor"
    answer: 0
    explanation: The slow signal shall stay and the fast noise shall go, so it is a low-pass. For fast changes the capacitor is nearly a short circuit to ground, and the output across it becomes small.
exercise:
  prompt: >
    An RC filter has R = 10 kΩ and C = 100 nF. The program should print the cutoff frequency in hertz and the period of that
    frequency in milliseconds: `159.2 Hz` and `6.28 ms`. Something is missing in the formula for the frequency. Fix it.
  language: python
  starter: |
    import math

    r = 10_000
    c = 100e-9

    cutoff = 1 / (r * c)
    period_ms = 1000 / cutoff
    print(f"{cutoff:.1f} Hz")
    print(f"{period_ms:.2f} ms")
  expectedOutput: |
    159.2 Hz
    6.28 ms
  hint: 1 / (R x C) counts radians per second. One full cycle has 2 x pi radians.
  solution: |
    import math

    r = 10_000
    c = 100e-9

    cutoff = 1 / (2 * math.pi * r * c)
    period_ms = 1000 / cutoff
    print(f"{cutoff:.1f} Hz")
    print(f"{period_ms:.2f} ms")
---

## Why it matters

Music, radio, the mains and the noise on a sensor line all have one thing in common: the voltage changes in a repeating way.
Once you can say how fast and how strongly, you can separate what you want from what disturbs you. A program that reads a
temperature every second and gets values that jump by two degrees does not need better software first. Often it needs one
resistor and one capacitor. The same filter can also be written in three lines of code, and you will do that too.

## The simple explanation

**Direct current (DC)** always flows in the same direction. **Alternating current (AC)** changes direction again and again.
The most important shape is the sine wave. Four numbers describe it:

```text
frequency f     cycles per second, unit hertz (Hz)
period T        duration of one cycle                 T = 1 / f
peak Vp         highest value, measured from zero
peak-to-peak    from the lowest to the highest value  Vpp = 2 x Vp
```

The average of a sine wave is zero, although it can heat a resistor. The useful value is therefore the **RMS** value (root mean
square): the DC voltage that would heat a resistor equally.

```text
RMS = square root of the average of the squares
sine wave only:   Vrms = Vp / 1.414        Vp = Vrms x 1.414
```

Voltages of AC supplies are RMS values. The mains with 220 V RMS therefore reaches a peak of 311 V, fifty times per second in each
direction. This number is only for understanding why the mains is so dangerous. Nothing in this track is connected to it.

**Reactance.** A capacitor carries more current the faster the voltage changes. It behaves like a resistance that depends on the
frequency. For an inductor it is the other way round:

```text
Xc = 1 / (2 x pi x f x C)      falls with the frequency
XL = 2 x pi x f x L            rises with the frequency       both in ohm
```

A reactance does not turn energy into heat, and its current and voltage are shifted by a quarter of a cycle. So you must not
simply add it to a resistance. Resistance and reactance stand at a right angle, and Pythagoras gives the **impedance** Z:

```text
|Z| = square root of (R x R + X x X)
```

**Filters.** Take a voltage divider and replace one resistor by a capacitor, and the division depends on the frequency. A
**low-pass** lets slow signals through, a **high-pass** lets fast ones through. The border is the **cutoff frequency**, where
R and Xc are equal:

```text
fc = 1 / (2 x pi x R x C)      at fc the output has 70.7 % of the input, that is -3 dB
gain in decibel = 20 x log10(Vout / Vin)
```

## Real-world analogy

Push a child on a heavy swing. If you push slowly, the swing follows your hand. If you shake your hand back and forth quickly, the
swing hardly moves: a low-pass. A high-pass is like your nose. You notice a new smell at once, but after some minutes in the
same room you no longer smell it. Only the change gets through, not the constant part.

## Visual explanation

```text
   LOW-PASS                               HIGH-PASS

   in ---[ R ]---+--- out                 in ---| |---+--- out
                 |                               C    |
               ----- C                               [ ]
               -----                                 [ ] R
                 |                                    |
                GND                                  GND

   gain                                   gain
    1 |*****                               1 |            *****
      |      *                               |         *
  0.7 |- - - - *                         0.7 |- - - - *
      |          *                           |     *
    0 +--------+----***--> f               0 +***-----+---------> f
               fc                                     fc
```

The two circuits use the same parts. Only the place of the output differs.

## Code example

By hand: a low-pass with R = 1.6 kΩ (E24) and C = 100 nF. How much of a 1000 Hz signal is left?

```text
cutoff        fc = 1 / (6.283 x 1600 x 0.0000001) = 994.7 Hz
reactance     Xc = 1 / (6.283 x 1000 x 0.0000001) = 1591.5 ohm
impedance     |Z| = root(1600 x 1600 + 1591.5 x 1591.5) = 2256.8 ohm
gain          Xc / |Z| = 1591.5 / 2256.8 = 0.705
```

```python
import math

R = 1600
C = 100e-9

def low_pass_gain(f):
    xc = 1 / (2 * math.pi * f * C)
    return xc / math.sqrt(R ** 2 + xc ** 2)

def high_pass_gain(f):
    xc = 1 / (2 * math.pi * f * C)
    return R / math.sqrt(R ** 2 + xc ** 2)

def decibel(gain):
    return round(20 * math.log10(gain), 1) + 0.0    # + 0.0 turns -0.0 into 0.0

print(f"cutoff: {1 / (2 * math.pi * R * C):.1f} Hz")
for f in (10, 100, 1000, 10_000, 100_000):
    low = low_pass_gain(f)
    high = high_pass_gain(f)
    print(f"{f:>6} Hz  low {low:.3f} {decibel(low):6.1f} dB"
          f"   high {high:.3f} {decibel(high):6.1f} dB")
```

## Step-by-step walkthrough

1. `low_pass_gain` is the voltage divider from the third lesson, with Xc below and Z as the total. The square root replaces the
   simple addition.
2. In the high-pass the output is across the resistor, therefore `R` stands on top of the fraction.
3. The first line is `cutoff: 994.7 Hz`.
4. At 100 Hz the low-pass has a gain of 0.995. A signal well below the cutoff passes almost untouched.
5. At 1000 Hz, very close to the cutoff, both filters have about 0.7: −3.0 dB.
6. At 10 kHz the low-pass has 0.099, which is −20.1 dB, and at 100 kHz −40.0 dB. **Above the cutoff each factor of ten in frequency
   takes away another factor of ten in voltage.** That is a gentle slope. A simple RC filter is no wall.
7. The two gains do not add up to 1. At the cutoff both are 0.7, because the two voltages are shifted against each other.

## Another worked example

"Divide by 1.414" is only true for a sine wave. For any other shape you go back to the definition: square, average, root. A program
can do this for a list of samples, as a digital oscilloscope does.

```python
import math

def rms(samples):
    return math.sqrt(sum(s * s for s in samples) / len(samples))

N = 1000
peak = 5.0
sine = [peak * math.sin(2 * math.pi * k / N) for k in range(N)]
square = [peak if k < N / 2 else -peak for k in range(N)]
triangle = [peak * (1 - 4 * abs(k / N - 0.5)) for k in range(N)]
pwm = [peak if k < N * 0.25 else 0.0 for k in range(N)]

for name, wave in [("sine", sine), ("square", square),
                   ("triangle", triangle), ("pwm 25 %", pwm)]:
    average = round(sum(wave) / N, 6) + 0.0
    print(f"{name:9} average {average:5.2f} V   rms {rms(wave):.2f} V")

print(f"heat of the pwm in 100 ohm: {rms(pwm) ** 2 / 100 * 1000:.1f} mW")
```

What is new here:

* All four signals have the same peak of 5 V, yet the RMS values are 3.54 V, 5.00 V, 2.89 V and 2.50 V.
* The three alternating shapes have an average of 0. The PWM signal, a pin that is on for a quarter of the time, has an average of
  1.25 V.
* The heat of the PWM signal is `62.5 mW`. Check: 5 V on 100 Ω makes 250 mW, and a quarter of the time gives a quarter of the heat.
  With the average voltage you would get only 15.6 mW, a wrong result.
* Cheap multimeters measure AC in a way that is correct only for sine waves. "True RMS" on the case means that the meter also
  handles other shapes.

## Common mistakes

* **Forgetting 2 × π.** 1 / (R × C) is not the cutoff in hertz; it is 6.28 times too large.
* **Adding R and X.** 300 Ω and 400 Ω give 500 Ω here, not 700 Ω.
* **Peak and RMS mixed up.** A capacitor must stand the *peak* voltage. A sine of 12 V RMS reaches 17 V.
* **Expecting a wall at the cutoff.** At fc 70 % still get through. To remove noise, place the cutoff well below it, but well above
  your signal.
* **Loading the filter.** The next circuit is parallel to the capacitor. Its resistance should be at least ten times R.
* **Filtering too much.** A cutoff that is far too low makes the sensor slow: the alarm comes too late.
* **Measuring the mains to check the 311 V.** Do not. A signal generator, a sound card output or a simulator shows the same shape
  safely.

## Try it yourself

1. **Period.** A tone has 440 Hz. How long is one period? *Expected:* `2.27 ms`.
2. **Reactance.** What is Xc of 1 µF at 50 Hz, and XL of 10 mH at 1 kHz? *Expected:* `3183 ohm` and `62.8 ohm`.
3. **Filter design.** A low-pass with C = 10 µF shall have its cutoff at about 1 Hz. Ideal R, E12 value and real cutoff?
   *Expected:* `15.9 kilo-ohm`, `15 kilo-ohm`, `1.06 Hz`.

If the result looks strange, check the prefix of C first. Nanofarad and microfarad differ by a factor of 1000.

## Mini assignment

A light sensor gives a voltage that changes within seconds, and lamps add a 100 Hz flicker. Design an RC low-pass that lets at least
95 % of a 1 Hz signal through and leaves less than 10 % of the 100 Hz flicker. First show by hand which range of cutoff
frequencies fulfils both conditions. Then choose E12 values with R between 1 kΩ and 100 kΩ, and check both gains with the Python
function from this lesson. Test your design in a simulator with two sources in series, 1 Hz and 100 Hz. Finally write down how long
the filter needs until it has followed a sudden change to 95 %. Use τ from the previous lesson.

## Summary

* T = 1 / f. RMS is the DC value with the same heating effect; peak / 1.414 holds only for a sine.
* Xc falls and XL rises with the frequency. With R they combine by Pythagoras.
* fc = 1 / (2 π R C). At fc the gain is 0.707 or −3 dB, and beyond it 20 dB are lost per factor of ten.
* Low-pass: output across the capacitor. High-pass: output across the resistor.
* Choose the cutoff between signal and noise, and watch the load and the delay.
* Next come diodes, which let current pass in one direction only and turn AC into DC.
