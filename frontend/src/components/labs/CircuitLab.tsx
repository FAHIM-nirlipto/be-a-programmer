import { useState } from "react";
import { Select } from "@/components/ui/misc";
import { useT, type MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LED_LIMIT_MA, LEDS, RESISTORS, solve, type LedColour, type Verdict } from "./circuit";

const GLOW: Record<LedColour, string> = { red: "#ef4444", green: "#22c55e", blue: "#3b82f6" };
const TONE: Record<Verdict, string> = {
  off: "bg-surface-2 text-fg",
  dim: "bg-info-soft text-info",
  good: "bg-success-soft text-success",
  tooMuch: "bg-danger-soft text-danger",
  resistorHot: "bg-warning-soft text-warning",
};
const ohm = (r: number) => (r >= 1000 ? `${r / 1000} kΩ` : `${r} Ω`);

/** A battery, a resistor and an LED: find a value that lights the LED without destroying it. */
export function CircuitLab() {
  const t = useT();
  const [volts, setVolts] = useState(5);
  const [ohms, setOhms] = useState<number>(330);
  const [led, setLed] = useState<LedColour>("red");
  const c = solve(volts, ohms, led);
  const light = Math.min(1, c.currentMa / LED_LIMIT_MA);
  const fact = (label: string, value: string, id: string) => (
    <div className="border-t border-border py-2.5 first:border-t-0">
      <dt className="text-xs text-muted">{label}</dt>
      <dd data-testid={id} className="font-mono text-lg font-semibold tabular-nums">
        {value}
      </dd>
    </div>
  );

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="min-w-0 space-y-4">
        <svg viewBox="0 0 420 220" role="img" aria-label={t("labs.circuit.drawing", { volts, ohms: ohm(ohms) })} className="w-full rounded-xl border border-border bg-surface">
          <g fill="none" stroke="var(--fg)" strokeWidth={2.5}>
            <path d="M70 95 V40 H150 M250 40 H350 V85 M350 135 V185 H70 V115" />
            <path d="M48 95 H92" />
            <path d="M58 115 H82" strokeWidth={6} />
            <rect x={150} y={28} width={100} height={24} rx={3} />
          </g>
          <circle cx={350} cy={110} r={18 + light * 26} fill={GLOW[led]} opacity={light * 0.35} />
          <path d="M332 92 H368 L350 124 Z" fill={GLOW[led]} opacity={0.25 + light * 0.75} stroke="var(--fg)" strokeWidth={2} />
          <path d="M332 126 H368 M350 124 V135 M350 85 V92" stroke="var(--fg)" strokeWidth={2.5} fill="none" />
          <g fill="var(--fg)" fontSize={14} fontFamily="monospace">
            <text x={100} y={110}>{volts} V</text>
            <text x={200} y={20} textAnchor="middle">{ohm(ohms)}</text>
            <text x={322} y={114} textAnchor="end">{LEDS[led].toFixed(1)} V</text>
            <text x={210} y={176} textAnchor="middle">I = {c.currentMa.toFixed(1)} mA</text>
          </g>
        </svg>
        <p data-testid="circuit-verdict" aria-live="polite" className={cn("rounded-xl p-4 text-sm font-medium", TONE[c.verdict])}>
          {t(`labs.circuit.verdict.${c.verdict}` as MessageKey, { volts: LEDS[led].toFixed(1), limit: LED_LIMIT_MA, ohms: c.smallestSafe ? ohm(c.smallestSafe) : "-" })}
        </p>
        <p className="text-xs text-muted">{t("labs.circuit.model")}</p>
      </div>
      <div className="min-w-0 space-y-5">
        <label className="block text-sm">
          <span className="flex justify-between font-medium">
            {t("labs.circuit.supply")} <span className="font-mono">{volts} V</span>
          </span>
          <input type="range" min={1.5} max={12} step={0.5} value={volts} onChange={(e) => setVolts(Number(e.target.value))} className="mt-2 w-full accent-[var(--accent)]" />
        </label>
        <label className="block text-sm font-medium">
          {t("labs.circuit.resistor")}
          <Select value={ohms} onChange={(e) => setOhms(Number(e.target.value))} className="mt-1.5">
            {RESISTORS.map((r) => (
              <option key={r} value={r}>
                {ohm(r)}
              </option>
            ))}
          </Select>
        </label>
        <label className="block text-sm font-medium">
          {t("labs.circuit.led")}
          <Select value={led} onChange={(e) => setLed(e.target.value as LedColour)} className="mt-1.5">
            {(Object.keys(LEDS) as LedColour[]).map((k) => (
              <option key={k} value={k}>
                {t(`labs.circuit.${k}` as MessageKey)} ({LEDS[k].toFixed(1)} V)
              </option>
            ))}
          </Select>
        </label>
        <dl className="rounded-xl border border-border bg-surface px-4">
          {fact(t("labs.circuit.current"), `${c.currentMa.toFixed(1)} mA`, "circuit-current")}
          {fact(t("labs.circuit.resistorVolts"), `${c.resistorVolts.toFixed(1)} V`, "circuit-volts")}
          {fact(t("labs.circuit.power"), `${c.resistorMw.toFixed(0)} mW`, "circuit-power")}
        </dl>
      </div>
    </div>
  );
}
