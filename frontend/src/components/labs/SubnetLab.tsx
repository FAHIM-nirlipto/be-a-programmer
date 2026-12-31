import { useState } from "react";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { bits, formatIp, parseIp, sameSubnet, subnet } from "./subnet";

/** Move the prefix and see which bits belong to the network, and whether two devices can talk directly. */
export function SubnetLab() {
  const t = useT();
  const [ipText, setIpText] = useState("192.168.10.77");
  const [otherText, setOtherText] = useState("192.168.10.130");
  const [prefix, setPrefix] = useState(24);
  const ip = parseIp(ipText);
  const other = parseIp(otherText);
  const s = ip === null ? null : subnet(ip, prefix);
  const direct = ip !== null && other !== null && sameSubnet(ip, other, prefix);

  const field = (id: string, label: string, value: string, onChange: (v: string) => void, valid: boolean) => (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!valid} className="font-mono" inputMode="decimal" autoComplete="off" />
      {!valid && <p className="mt-1 text-xs text-danger">{t("labs.net.invalid")}</p>}
    </div>
  );

  const row = (label: string, n: number) => (
    <div className="grid gap-1 border-t border-border py-3 first:border-t-0 sm:grid-cols-[9rem_9rem_1fr] sm:items-center">
      <span className="text-sm text-muted">{label}</span>
      <span className="font-mono text-sm font-semibold">{formatIp(n)}</span>
      <span aria-hidden className="flex flex-wrap gap-x-2 font-mono text-[13px]">
        {[0, 8, 16, 24].map((o) => (
          <span key={o}>
            {[...bits(n).slice(o, o + 8)].map((b, i) => (
              <span key={i} className={o + i < prefix ? "font-semibold text-accent-strong" : "text-muted"}>
                {b}
              </span>
            ))}
          </span>
        ))}
      </span>
    </div>
  );

  return (
    <div className="min-w-0 space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        {field("net-ip", t("labs.net.address"), ipText, setIpText, ip !== null)}
        <label className="block text-sm">
          <span className="flex justify-between font-medium">
            {t("labs.net.prefix")} <span className="font-mono">/{prefix}</span>
          </span>
          <input type="range" min={8} max={30} value={prefix} onChange={(e) => setPrefix(Number(e.target.value))} className="mt-4 w-full accent-[var(--accent)]" />
        </label>
        {field("net-other", t("labs.net.other"), otherText, setOtherText, other !== null)}
      </div>
      {s && (
        <div className="rounded-xl border border-border bg-surface px-4">
          {row(t("labs.net.address"), ip!)}
          {row(t("labs.net.mask"), s.mask)}
          {row(t("labs.net.network"), s.network)}
          {row(t("labs.net.broadcast"), s.broadcast)}
        </div>
      )}
      <p className="text-xs text-muted">{t("labs.net.legend")}</p>
      {s && (
        <p className="text-sm" data-testid="subnet-hosts">
          {t("labs.net.hosts", { hosts: s.hosts.toLocaleString("en"), first: formatIp(s.first), last: formatIp(s.last) })}
        </p>
      )}
      {s && other !== null && (
        <p data-testid="subnet-verdict" aria-live="polite" className={cn("rounded-xl p-4 text-sm font-medium", direct ? "bg-success-soft text-success" : "bg-info-soft text-info")}>
          {t(direct ? "labs.net.direct" : "labs.net.router", { network: `${formatIp(subnet(other, prefix).network)}/${prefix}` })}
        </p>
      )}
    </div>
  );
}
