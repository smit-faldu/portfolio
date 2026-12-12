"use client";

// Live mini-visuals for the Projects bento. Each one runs on its own and reacts to the
// cursor anywhere inside its tile ([data-tile]). Under reduced motion they render static.

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Setup = (el: HTMLDivElement, tile: HTMLElement, ctx: { visible: () => boolean; accent: string; base: string }) => () => void;

function useViz(setup: Setup) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const el = ref.current!;
      const tile = el.closest<HTMLElement>("[data-tile]") ?? el;
      const st = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top" });
      const css = getComputedStyle(tile);
      const cleanup = setup(el, tile, {
        visible: () => st.isActive,
        accent: css.getPropertyValue("--color-accent").trim(),
        base: "#5d5b57",
      });
      return () => {
        cleanup();
        st.kill();
      };
    });
  });
  return ref;
}

const svgPoint = (svg: SVGSVGElement, e: PointerEvent) =>
  new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());

const listen = (tile: HTMLElement, handlers: Partial<Record<"pointermove" | "pointerleave", (e: PointerEvent) => void>>) => {
  for (const [k, fn] of Object.entries(handlers)) tile.addEventListener(k, fn as EventListener);
  return () => {
    for (const [k, fn] of Object.entries(handlers)) tile.removeEventListener(k, fn as EventListener);
  };
};

const Box = ({ x, y, w, label, id }: { x: number; y: number; w: number; label: string; id?: string }) => (
  <g data-node={id}>
    <rect x={x} y={y - 15} width={w} height={30} rx={8} fill="#1c1c1c" stroke="#3a3936" />
    <text x={x + w / 2} y={y + 4} textAnchor="middle" className="fill-paper font-mono text-[11px] uppercase">
      {label}
    </text>
  </g>
);

/* ── 1. CloudDash: triage routes each query to the agent nearest the cursor ── */
const AGENTS = [
  { id: "technical", y: 46 },
  { id: "billing", y: 120 },
  { id: "escalation", y: 194 },
];

export function RouterViz() {
  const ref = useViz((el, tile, { accent }) => {
    const svg = el.querySelector("svg")!;
    const packet = el.querySelector("[data-packet]")!;
    const intent = el.querySelector("[data-intent]")!;
    const triage = el.querySelector('[data-node="triage"] rect')!;
    const rects = AGENTS.map((a) => el.querySelector(`[data-node="${a.id}"] rect`)!);
    const wires = AGENTS.map((a) => el.querySelector(`[data-wire="${a.id}"]`)!);
    let pointerY: number | null = null;
    let turn = 0;
    let tl: gsap.core.Timeline | undefined;

    const run = () => {
      const i =
        pointerY === null
          ? turn++ % 3
          : AGENTS.reduce((best, a, j) => (Math.abs(a.y - pointerY!) < Math.abs(AGENTS[best].y - pointerY!) ? j : best), 0);
      const a = AGENTS[i];
      tl = gsap
        .timeline({ onComplete: run })
        .set(packet, { attr: { cx: 86, cy: 120 }, opacity: 1 })
        .to(packet, { attr: { cx: 130 }, duration: 0.35, ease: "none" })
        .set(triage, { attr: { stroke: accent } })
        .call(() => void (intent.textContent = `intent → ${a.id}`))
        .set(packet, { attr: { cx: 210 } }, "+=0.35")
        .set(wires[i], { attr: { stroke: accent } })
        .to(packet, { attr: { cx: 250 }, duration: 0.18, ease: "none" })
        .to(packet, { attr: { cy: a.y }, duration: 0.22, ease: "none" })
        .to(packet, { attr: { cx: 290 }, duration: 0.18, ease: "none" })
        .set(packet, { opacity: 0 })
        .set(rects[i], { attr: { stroke: accent, fill: "#2a1420" } })
        .set([triage, wires[i]], { attr: { stroke: "#3a3936" } }, "+=0.5")
        .set(rects[i], { attr: { stroke: "#3a3936", fill: "#1c1c1c" } }, "+=0.2");
    };
    run();
    const off = listen(tile, {
      pointermove: (e) => void (pointerY = svgPoint(svg, e).y),
      pointerleave: () => void (pointerY = null),
    });
    return () => {
      tl?.kill();
      off();
    };
  });

  return (
    <div ref={ref} className="h-full w-full">
      <svg viewBox="0 0 400 240" className="h-full w-full" aria-hidden>
        <path d="M86 120 H130" stroke="#3a3936" fill="none" />
        {AGENTS.map((a) => (
          <path key={a.id} data-wire={a.id} d={`M210 120 H250 V${a.y} H290`} stroke="#3a3936" strokeWidth={1.5} fill="none" />
        ))}
        <Box x={14} y={120} w={72} label="query" />
        <Box x={130} y={120} w={80} label="triage" id="triage" />
        {AGENTS.map((a) => (
          <Box key={a.id} x={290} y={a.y} w={100} label={a.id} id={a.id} />
        ))}
        <text data-intent x={170} y={154} textAnchor="middle" className="fill-muted font-mono text-[10px]">
          intent → …
        </text>
        <circle data-packet cx={86} cy={120} r={5} className="fill-accent" opacity={0} />
      </svg>
    </div>
  );
}

/* ── 2. GraphRAG: multi-hop pulse spreads from the node nearest the cursor ── */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const GRAPH = (() => {
  const r = rng(7);
  const nodes: { x: number; y: number }[] = [];
  while (nodes.length < 30) {
    const p = { x: 20 + r() * 360, y: 18 + r() * 244 };
    if (nodes.every((n) => Math.hypot(n.x - p.x, n.y - p.y) > 40)) nodes.push(p);
  }
  const key = new Set<string>();
  const edges: [number, number][] = [];
  nodes.forEach((n, i) => {
    nodes
      .map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y) }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
      .forEach(({ j }) => {
        const k = [i, j].sort((a, b) => a - b).join("-");
        if (!key.has(k)) {
          key.add(k);
          edges.push([i, j]);
        }
      });
  });
  const adj = nodes.map((_, i) => edges.filter((e) => e.includes(i)).map((e) => (e[0] === i ? e[1] : e[0])));
  return { nodes, edges, adj };
})();

export function GraphViz() {
  const ref = useViz((el, tile, { accent, base }) => {
    const svg = el.querySelector("svg")!;
    const circles = [...el.querySelectorAll<SVGCircleElement>("[data-n]")];
    const lines = [...el.querySelectorAll<SVGLineElement>("[data-e]")];
    const hop = el.querySelector("[data-hop]")!;
    let seed = 0;
    let tl: gsap.core.Timeline | undefined;
    let last = 0;

    const pulse = (s: number) => {
      tl?.progress(1).kill();
      seed = s;
      const depth = new Map([[s, 0]]);
      const queue = [s];
      while (queue.length) {
        const n = queue.shift()!;
        if (depth.get(n)! >= 3) continue;
        for (const m of GRAPH.adj[n])
          if (!depth.has(m)) {
            depth.set(m, depth.get(n)! + 1);
            queue.push(m);
          }
      }
      tl = gsap.timeline({ onComplete: () => void gsap.delayedCall(0.5, () => pulse(Math.floor(Math.random() * circles.length))) });
      depth.forEach((d, n) => {
        const r0 = Number(circles[n].dataset.r);
        tl!.to(circles[n], { attr: { r: r0 + 2.5 }, fill: accent, duration: 0.2 }, d * 0.28)
          .to(circles[n], { attr: { r: r0 }, fill: base, duration: 0.7 }, d * 0.28 + 0.9);
        tl!.call(() => void (hop.textContent = `seed #${String(s).padStart(2, "0")} · hop ${d}/3`), [], d * 0.28);
      });
      GRAPH.edges.forEach(([a, b], i) => {
        const da = depth.get(a), db = depth.get(b);
        if (da === undefined || db === undefined || Math.abs(da - db) !== 1) return;
        const d = Math.max(da, db);
        tl!.to(lines[i], { stroke: accent, strokeOpacity: 1, duration: 0.2 }, d * 0.28)
          .to(lines[i], { stroke: base, strokeOpacity: 0.6, duration: 0.7 }, d * 0.28 + 0.9);
      });
    };
    pulse(0);
    const off = listen(tile, {
      pointermove: (e) => {
        const p = svgPoint(svg, e);
        let best = 0;
        GRAPH.nodes.forEach((n, i) => {
          if (Math.hypot(n.x - p.x, n.y - p.y) < Math.hypot(GRAPH.nodes[best].x - p.x, GRAPH.nodes[best].y - p.y)) best = i;
        });
        if (best !== seed && performance.now() - last > 350) {
          last = performance.now();
          pulse(best);
        }
      },
    });
    return () => {
      tl?.kill();
      gsap.killTweensOf(pulse);
      off();
    };
  });

  return (
    <div ref={ref} className="relative h-full w-full">
      <svg viewBox="0 0 400 280" className="h-full w-full" aria-hidden>
        {GRAPH.edges.map(([a, b], i) => (
          <line
            key={i}
            data-e
            x1={GRAPH.nodes[a].x}
            y1={GRAPH.nodes[a].y}
            x2={GRAPH.nodes[b].x}
            y2={GRAPH.nodes[b].y}
            stroke="#5d5b57"
            strokeOpacity={0.6}
          />
        ))}
        {GRAPH.nodes.map((n, i) => {
          const r = 2.5 + GRAPH.adj[i].length * 0.9;
          return <circle key={i} data-n data-r={r} cx={n.x} cy={n.y} r={r} fill="#5d5b57" />;
        })}
      </svg>
      <p data-hop className="label absolute right-0 bottom-0 text-[10px] text-muted">
        seed #00 · hop 0/3
      </p>
    </div>
  );
}

/* ── 3. Voice: cursor movement is "speech"; VAD fires and a token runs the pipeline ── */
const STAGES = ["vad", "turn", "stt", "llm", "tts"];
const BARS = 26;

export function VoiceViz() {
  const ref = useViz((el, tile, { visible, accent }) => {
    const bars = [...el.querySelectorAll<SVGRectElement>("[data-bar]")];
    const chips = STAGES.map((s) => el.querySelector(`[data-node="${s}"] rect`)!);
    const token = el.querySelector("[data-token]")!;
    let energy = 0;
    let t = 0;
    let running = false;
    let idle = 0;
    let lx = 0, ly = 0;

    const fire = () => {
      running = true;
      const tl = gsap.timeline({ onComplete: () => void (running = false) }).set(token, { opacity: 1, attr: { cx: 158 } });
      chips.forEach((c, i) => {
        tl.to(token, { attr: { cx: 182 + i * 46 }, duration: 0.22, ease: "power1.inOut" })
          .set(c, { attr: { stroke: accent, fill: "#2a1420" } })
          .set(c, { attr: { stroke: "#3a3936", fill: "#1c1c1c" } }, "+=0.35");
      });
      tl.set(token, { opacity: 0 });
    };
    const tick = (_: number, dt: number) => {
      if (!visible()) return;
      t += dt / 1000;
      idle += dt / 1000;
      energy *= 0.95;
      if (!running && (energy > 0.55 || idle > 4.5)) {
        idle = 0;
        fire();
      }
      const amp = 12 + energy * 52;
      bars.forEach((b, i) => {
        const h = Math.max(2, amp * (0.3 + 0.7 * Math.abs(Math.sin(t * 5 + i * 0.6) * Math.cos(t * 2.3 + i))));
        b.setAttribute("y", String(90 - h / 2));
        b.setAttribute("height", String(h));
      });
    };
    gsap.ticker.add(tick);
    const off = listen(tile, {
      pointermove: (e) => {
        energy = Math.min(1, energy + Math.hypot(e.clientX - lx, e.clientY - ly) / 260);
        lx = e.clientX;
        ly = e.clientY;
      },
    });
    return () => {
      gsap.ticker.remove(tick);
      off();
    };
  });

  return (
    <div ref={ref} className="h-full w-full">
      <svg viewBox="0 0 400 180" className="h-full w-full" aria-hidden>
        {Array.from({ length: BARS }, (_, i) => (
          <rect key={i} data-bar x={8 + i * 5.4} y={86} width={3} height={8} rx={1.5} className="fill-accent" />
        ))}
        <path d="M150 90 H390" stroke="#3a3936" strokeDasharray="2 4" />
        {STAGES.map((s, i) => (
          <Box key={s} x={162 + i * 46} y={90} w={40} label={s} id={s} />
        ))}
        <circle data-token cx={158} cy={70} r={4} className="fill-accent" opacity={0} />
        <text x={8} y={150} className="fill-muted font-mono text-[10px]">
          move to speak · audio stays local
        </text>
      </svg>
    </div>
  );
}

/* ── 4. Mock Pitch: cursor x sets the investor's tone; questions adapt ── */
const QUESTIONS = {
  friendly: ["Walk me through the problem you solve.", "Who is your first customer?", "What does the product do today?"],
  tough: ["Why won't an incumbent copy this in a month?", "Your CAC looks optimistic. Defend it.", "Why are you the team to win this?"],
};

export function PitchViz() {
  const ref = useViz((el, tile) => {
    const q = el.querySelector<HTMLElement>("[data-qtext]")!;
    const bar = el.querySelector("[data-eval]")!;
    const knob = el.querySelector("[data-knob]")!;
    const toneEl = el.querySelector("[data-tone]")!;
    let tone: keyof typeof QUESTIONS = "friendly";
    let k = 0;
    let tl: gsap.core.Timeline | undefined;
    const next = () => {
      const text = QUESTIONS[tone][k++ % 3];
      const o = { n: 0 };
      tl = gsap
        .timeline({ onComplete: next })
        .set(bar, { scaleX: 0 })
        .to(o, { n: text.length, duration: text.length * 0.028, ease: "none", onUpdate: () => void (q.textContent = text.slice(0, o.n | 0)) })
        .to(bar, { scaleX: 1, duration: 1.6, ease: "power1.inOut" }, "+=0.3")
        .to({}, { duration: 0.8 });
    };
    next();
    const setX = gsap.quickTo(knob, "left", { duration: 0.3, ease: "power3.out", unit: "%" });
    const off = listen(tile, {
      pointermove: (e) => {
        const r = tile.getBoundingClientRect();
        const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        setX(f * 100);
        const t2 = f > 0.5 ? "tough" : "friendly";
        if (t2 !== tone) {
          tone = t2;
          toneEl.textContent = t2;
        }
      },
    });
    return () => {
      tl?.kill();
      off();
    };
  });

  return (
    <div ref={ref} className="flex h-full w-full flex-col justify-center gap-4">
      <div className="label flex items-center gap-3 text-[10px] text-muted">
        <span>friendly</span>
        <span className="relative h-px flex-1 bg-paper/25">
          <span data-knob className="absolute top-1/2 left-0 size-2.5 -translate-1/2 rounded-full bg-accent" />
        </span>
        <span>tough</span>
      </div>
      <div className="rounded-2xl rounded-bl-sm bg-paper px-4 py-3 text-[15px] leading-snug text-ink">
        <span className="label block text-[10px] text-muted">
          investor · <span data-tone>friendly</span>
        </span>
        <span data-qtext className="block min-h-[2.6em]">
          {QUESTIONS.friendly[0]}
        </span>
      </div>
      <div className="label flex items-center gap-3 text-[10px] text-muted">
        <span>evaluating answer</span>
        <span className="h-1 flex-1 overflow-hidden rounded-full bg-paper/15">
          <span data-eval className="block h-full origin-left scale-x-0 bg-accent" />
        </span>
      </div>
    </div>
  );
}

/* ── 5. ArXiv: paper cards fan out as the cursor moves across the tile ── */
const CARDS = [-7, -2.5, 2.5, 7];

export function PapersViz() {
  const ref = useViz((el, tile) => {
    const cards = [...el.querySelectorAll<HTMLElement>("[data-card]")];
    const setters = cards.map((c) => ({
      x: gsap.quickTo(c, "xPercent", { duration: 0.5, ease: "power3.out" }),
      r: gsap.quickTo(c, "rotation", { duration: 0.5, ease: "power3.out" }),
    }));
    const spread = (s: number) =>
      setters.forEach((st, i) => {
        st.x((i - 1.5) * s * 32);
        st.r(CARDS[i] * (1 + s * 1.6));
      });
    spread(0);
    const float = gsap.to(cards, { y: -4, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.2 });
    const off = listen(tile, {
      pointermove: (e) => {
        const r = tile.getBoundingClientRect();
        spread(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
      },
      pointerleave: () => spread(0),
    });
    return () => {
      float.kill();
      off();
    };
  });

  return (
    <div ref={ref} className="relative h-full min-h-[150px] w-full">
      {CARDS.map((rot, i) => (
        <div
          key={i}
          data-card
          className="absolute top-1/2 left-1/2 h-[120px] w-[92px] -translate-1/2 rounded-md border border-ink/10 bg-paper p-2.5 shadow-[0_8px_24px_rgba(0,0,0,.4)]"
          style={{ rotate: `${rot}deg` }}
        >
          <p className="font-mono text-[9px] text-muted">arXiv</p>
          <span className="mt-2 block h-1.5 w-full rounded bg-ink/80" />
          <span className="mt-1 block h-1.5 w-4/5 rounded bg-ink/80" />
          {[0, 1, 2, 3].map((j) => (
            <span key={j} className="mt-1.5 block h-1 w-full rounded bg-ink/15" />
          ))}
          {i === CARDS.length - 1 && (
            <span className="absolute right-2 bottom-2 rounded-sm bg-accent px-1 font-mono text-[8px] text-ink">summary</span>
          )}
        </div>
      ))}
    </div>
  );
}
