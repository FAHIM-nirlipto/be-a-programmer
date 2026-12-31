/** One battery, one resistor and one LED in series, with a fixed LED voltage (the model used in the lessons). */
export const RESISTORS = [47, 100, 150, 220, 330, 470, 680, 1000, 2200, 4700, 10000] as const;
export const LEDS = { red: 2.0, green: 2.2, blue: 3.0 } as const;
export type LedColour = keyof typeof LEDS;

/** What a common 5 mm LED and a small resistor are made for. */
export const LED_LIMIT_MA = 20;
export const RESISTOR_LIMIT_MW = 250;

export type Verdict = "off" | "dim" | "good" | "tooMuch" | "resistorHot";

export interface Circuit {
  currentMa: number;
  resistorVolts: number;
  resistorMw: number;
  verdict: Verdict;
  /** Smallest value from the list that keeps the LED inside its limit. */
  smallestSafe: number | null;
}

export function solve(volts: number, ohms: number, led: LedColour): Circuit {
  const resistorVolts = Math.max(0, volts - LEDS[led]);
  const current = resistorVolts / ohms;
  const currentMa = current * 1000;
  const resistorMw = current * resistorVolts * 1000;
  const verdict: Verdict = currentMa === 0 ? "off" : currentMa > LED_LIMIT_MA ? "tooMuch" : resistorMw > RESISTOR_LIMIT_MW ? "resistorHot" : currentMa < 1 ? "dim" : "good";
  return { currentMa, resistorVolts, resistorMw, verdict, smallestSafe: RESISTORS.find((r) => (resistorVolts / r) * 1000 <= LED_LIMIT_MA) ?? null };
}
