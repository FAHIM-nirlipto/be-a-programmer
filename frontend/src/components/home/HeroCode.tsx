import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const WORDS = ["Learn.", "Code.", "Break.", "Build.", "Become."];

/** The motto, lighting up one verb at a time (the last one, "Become.", stays lit when motion is reduced). */
export function MottoLine() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(WORDS.length - 1);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setI((v) => (v + 1) % WORDS.length), 1600);
    return () => clearInterval(id);
  }, [reduce]);
  return (
    <span className="inline-flex flex-wrap gap-x-[0.35em]">
      {WORDS.map((w, idx) => (
        <motion.span
          key={w}
          animate={{ opacity: idx === i ? 1 : 0.45, y: idx === i ? -2 : 0 }}
          transition={{ duration: 0.3 }}
          className={idx === i ? "text-gradient" : undefined}
        >
          {w}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * Decorative editor window: a real-looking beginner bug being investigated. It is an illustration of the
 * Debugging Lab workflow, not a claim about any run result.
 */
export function HeroCode() {
  return (
    <div className="glow relative w-full min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-code-bg text-left shadow-2xl">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 truncate font-mono text-xs text-white/50">debugging-lab / average.py</span>
      </div>
      <pre className="overflow-x-auto px-4 py-4 font-mono text-[12.5px] leading-6 text-white/85 sm:text-[13px]">
        <code>
          <span className="text-[#c792ea]">def</span> <span className="text-[#82aaff]">average</span>(scores):{"\n"}
          {"    "}total = <span className="text-[#f78c6c]">0</span>{"\n"}
          {"    "}<span className="text-[#c792ea]">for</span> s <span className="text-[#c792ea]">in</span> scores:{"\n"}
          {"        "}total += s{"\n"}
          <span className="block rounded bg-[#ef4444]/15 outline outline-1 outline-[#ef4444]/40">
            {"    "}<span className="text-[#c792ea]">return</span> total / <span className="text-[#f78c6c]">len</span>(scores) <span className="text-white/40"># what if scores is empty?</span>
          </span>
        </code>
      </pre>
      <div className="space-y-2 border-t border-white/10 px-4 py-3 text-[12.5px]">
        <p className="font-mono text-[#f87171]">ZeroDivisionError: division by zero</p>
        <div className="flex flex-wrap gap-2">
          {["1. Read the error", "2. Form a hypothesis", "3. Fix & re-run"].map((s, i) => (
            <span
              key={s}
              className={
                i === 1
                  ? "rounded-full bg-[#8b6cff]/25 px-2.5 py-1 font-semibold text-[#c4b5fd]"
                  : "rounded-full bg-white/5 px-2.5 py-1 text-white/60"
              }
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
