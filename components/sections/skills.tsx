"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  siDocker, siFastapi, siGooglecloud, siGooglegemini, siHuggingface, siJavascript, siLangchain,
  siLanggraph, siLivekit, siMongodb, siNextdotjs, siNumpy, siOllama, siPandas, siPipecat, siPython,
  siPytorch, siReact, siScikitlearn, siSqlite, siStreamlit, siTailwindcss, siTensorflow, siWebrtc,
  type SimpleIcon,
} from "simple-icons";
import { projects } from "@/content/site";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// 05 / STACK — Logo orbit (user's pick). Initials at the core, four rings of real tool
// logos (Simple Icons, CC0) orbiting at different speeds; logos stay upright.
// Scroll: rings expand out of the core; scroll speed spins them faster.
// Cursor: depth parallax — rings drift toward the pointer, outer rings more (a 3D tilt was
// tried and dropped: Chrome stops hit-testing children of the tilted stage); hovering a planet stops its
// ring, enlarges it, and the side panel shows which projects used that tool.
// Tools without a Simple Icons logo get a lettered planet.

type Tool = { name: string; icon?: SimpleIcon; mono?: string; match?: string };
type Ring = { label: string; tools: Tool[]; dur: number; dir: 1 | -1; r: number };

const RINGS: Ring[] = [
  { label: "Agents", dur: 34, dir: 1, r: 0.36, tools: [
    { name: "LangChain", icon: siLangchain },
    { name: "LangGraph", icon: siLanggraph },
    { name: "AutoGen", mono: "Ag" },
    { name: "LlamaIndex", mono: "Li" },
  ] },
  { label: "Models & retrieval", dur: 52, dir: -1, r: 0.56, tools: [
    { name: "Gemini", icon: siGooglegemini },
    { name: "Ollama", icon: siOllama },
    { name: "Hugging Face", icon: siHuggingface },
    { name: "PyTorch", icon: siPytorch },
    { name: "TensorFlow", icon: siTensorflow },
    { name: "scikit-learn", icon: siScikitlearn },
    { name: "FAISS", mono: "Fa" },
    { name: "NetworkX", mono: "Nx" },
  ] },
  { label: "Frontend & deploy", dur: 70, dir: 1, r: 0.75, tools: [
    { name: "JavaScript", icon: siJavascript },
    { name: "React", icon: siReact },
    { name: "Next.js", icon: siNextdotjs },
    { name: "Tailwind CSS", icon: siTailwindcss },
    { name: "Streamlit", icon: siStreamlit },
    { name: "Docker", icon: siDocker },
    { name: "Google Cloud", icon: siGooglecloud, match: "GCP" },
  ] },
  { label: "Voice & backend", dur: 92, dir: -1, r: 0.94, tools: [
    { name: "LiveKit", icon: siLivekit },
    { name: "Pipecat", icon: siPipecat },
    { name: "WebRTC", icon: siWebrtc },
    { name: "Python", icon: siPython },
    { name: "FastAPI", icon: siFastapi },
    { name: "MongoDB", icon: siMongodb },
    { name: "SQLite", icon: siSqlite },
    { name: "Pandas", icon: siPandas },
    { name: "NumPy", icon: siNumpy },
    { name: "Playwright", mono: "Pw" },
  ] },
];

// Techniques have no logo; they sit as a chip belt below the system.
const TECHNIQUES = [
  "Multi-agent orchestration", "Tool calling", "Structured output", "Guardrails", "LLM-as-a-judge",
  "Prompt engineering", "RAG", "GraphRAG", "Knowledge graphs", "Query rewriting", "Voice activity detection",
  "Turn detection", "STT", "TTS", "SQL", "WebSockets", "CI/CD",
];

const TOOL_COUNT = RINGS.reduce((n, r) => n + r.tools.length, 0);

const usedIn = (t: Tool) =>
  projects
    .filter((p) => p.stack.some((s) => s.toLowerCase().includes((t.match ?? t.name).toLowerCase())))
    .map((p) => p.title);

// Very light brand colours (e.g. LiveKit white) would vanish on a white planet.
const fill = (hex: string) => {
  const n = parseInt(hex, 16);
  const l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l > 0.85 ? "#0e0e0e" : `#${hex}`;
};

export function Skills() {
  const root = useRef<HTMLElement>(null);
  const spins = useRef<gsap.core.Timeline[]>([]);
  // While a planet is hovered the tilt freezes, so the planet never slides out from under the cursor.
  const frozen = useRef(false);
  const [hover, setHover] = useState<{ ring: number; tool: Tool } | null>(null);
  const [ringFocus, setRingFocus] = useState<number | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Orbits: ring turns one way, its planets counter-turn so logos stay upright.
        spins.current = RINGS.map((ring, i) =>
          gsap
            .timeline({ repeat: -1 })
            .to(`[data-ring="${i}"]`, { rotation: 360 * ring.dir, duration: ring.dur, ease: "none" }, 0)
            .to(`[data-ring="${i}"] [data-upright]`, { rotation: -360 * ring.dir, duration: ring.dur, ease: "none" }, 0),
        );

        // Entry: rings expand out of the core.
        gsap.from("[data-orbit]", {
          scale: 0.2,
          opacity: 0,
          duration: 1.4,
          ease: "expo.out",
          stagger: 0.12,
          scrollTrigger: { trigger: "[data-stage]", start: "top 80%" },
        });
        gsap.from("[data-core]", {
          scale: 0,
          duration: 0.9,
          ease: "back.out(2)",
          scrollTrigger: { trigger: "[data-stage]", start: "top 80%" },
        });

        // Scroll speed spins the system faster, then settles.
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            if (frozen.current) return; // hovering: keep the stopped ring stopped
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 600, 2);
            spins.current.forEach((tl) => {
              if (tl.timeScale() === 0) return; // a hovered ring stays stopped
              gsap.to(tl, { timeScale: boost, duration: 0.2, overwrite: true });
              gsap.to(tl, { timeScale: 1, duration: 1.2, delay: 0.2, ease: "power2.out" });
            });
          },
        });

        // Parallax: each ring layer drifts toward the pointer by its depth; the core drifts back.
        const el = root.current!;
        const stage = el.querySelector<HTMLElement>("[data-stage]")!;
        const layers = [...el.querySelectorAll<HTMLElement>("[data-orbit]"), el.querySelector<HTMLElement>("[data-core-wrap]")!];
        const depth = [...RINGS.map((_, i) => (i + 1) * 7), -6];
        const movers = layers.map((l) => ({
          x: gsap.quickTo(l, "x", { duration: 0.9, ease: "power3.out" }),
          y: gsap.quickTo(l, "y", { duration: 0.9, ease: "power3.out" }),
        }));
        const onMove = (e: PointerEvent) => {
          if (frozen.current) return;
          const r = stage.getBoundingClientRect();
          const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
          const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
          movers.forEach((m, i) => {
            m.x(nx * depth[i]);
            m.y(ny * depth[i]);
          });
        };
        const onLeave = () => movers.forEach((m) => (m.x(0), m.y(0)));
        if (window.matchMedia("(hover: hover)").matches) {
          el.addEventListener("pointermove", onMove);
          el.addEventListener("pointerleave", onLeave);
        }
        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        };
      });
    },
    { scope: root },
  );

  const stop = (i: number | null) =>
    spins.current.forEach((tl, j) => {
      gsap.killTweensOf(tl); // cancel pending scroll-boost settles
      gsap.to(tl, { timeScale: j === i ? 0 : 1, duration: j === i ? 0.1 : 0.5 });
    });

  const enterTool = (ring: number, tool: Tool) => {
    frozen.current = true;
    gsap.killTweensOf(root.current?.querySelectorAll("[data-orbit], [data-core-wrap]") ?? [], "x,y");
    setHover({ ring, tool });
    stop(ring);
  };
  const leaveTool = () => {
    frozen.current = false;
    setHover(null);
    stop(ringFocus);
  };
  const focusRing = (i: number | null) => {
    frozen.current = i !== null;
    setRingFocus(i);
    stop(i);
  };

  const shown = hover?.tool;
  const projectsUsing = shown ? usedIn(shown) : [];

  return (
    <section
      ref={root}
      id="skills"
      aria-labelledby="skills-title"
      className="overflow-hidden bg-paper pt-6 pb-20 text-ink [--color-accent:var(--color-emerald)] md:pb-28"
    >
      <div className="grid-12 label items-baseline">
        <span className="col-span-6 md:col-span-3">05 / Stack</span>
        <span className="col-span-6 text-right text-muted md:col-span-3 md:col-start-10">
          {TOOL_COUNT} tools · {TECHNIQUES.length} techniques
        </span>
      </div>

      <div className="grid-12 mt-12 items-center gap-y-10 md:mt-16">
        {/* Side panel: heading, ring legend, hovered tool */}
        <div className="col-span-12 md:col-span-4">
          <h2 id="skills-title" className="text-[clamp(48px,6vw,96px)] leading-[0.9] font-semibold tracking-[-0.05em]">
            Toolbox<span className="text-accent">.</span>
          </h2>
          <p className="mt-4 max-w-[34ch] text-[17px] leading-snug text-muted">
            The tools I build with, in orbit by role. Hover a planet to see where I used it.
          </p>

          <ul className="mt-8 border-t border-ink/15">
            {RINGS.map((ring, i) => (
              <li key={ring.label} className="border-b border-ink/15">
                <button
                  type="button"
                  onPointerEnter={() => focusRing(i)}
                  onPointerLeave={() => focusRing(null)}
                  onFocus={() => focusRing(i)}
                  onBlur={() => focusRing(null)}
                  className={`flex w-full items-baseline justify-between py-3 text-left transition-colors ${ringFocus === i ? "text-accent" : ""}`}
                >
                  <span className="text-[17px] font-medium">
                    <span className="label mr-3 text-muted">R{i + 1}</span>
                    {ring.label}
                  </span>
                  <span className="label text-muted">{String(ring.tools.length).padStart(2, "0")}</span>
                </button>
              </li>
            ))}
          </ul>

          {/* Readout for the hovered planet */}
          <div aria-live="polite" className="mt-6 h-[132px] overflow-hidden rounded-2xl bg-ink p-5 text-paper">
            {hover && shown ? (
              <>
                <p className="label text-[10px] text-accent">
                  R{hover.ring + 1} · {RINGS[hover.ring].label}
                </p>
                <p className="mt-1 text-[26px] leading-tight font-semibold tracking-[-0.02em]">{shown.name}</p>
                <p className="label mt-2 text-[10px] text-paper/60">
                  {projectsUsing.length ? `Used in: ${projectsUsing.join(" · ")}` : "In my day-to-day toolkit"}
                </p>
              </>
            ) : (
              <p className="label text-[11px] text-paper/60">Hover a planet ↗</p>
            )}
          </div>
        </div>

        {/* The orbit system */}
        <div className="col-span-12 md:col-span-8">
          <div
            data-stage
            className="relative mx-auto aspect-square w-full max-w-[760px] [container-type:size]"
          >
            {RINGS.map((ring, i) => (
              // outer: GSAP entry (scale/opacity); inner: CSS focus dimming — never both on one node
              <div key={ring.label} data-orbit className="pointer-events-none absolute inset-0">
                <div className={`absolute inset-0 transition-opacity duration-300 ${ringFocus !== null && ringFocus !== i ? "opacity-25" : ""}`}>
                {/* track */}
                <div
                  className={`absolute top-1/2 left-1/2 -translate-1/2 rounded-full border border-dashed transition-colors ${ringFocus === i || hover?.ring === i ? "border-accent" : "border-ink/20"}`}
                  style={{ width: `${ring.r * 100}cqw`, height: `${ring.r * 100}cqw` }}
                />
                {/* rotating ring of planets */}
                <div data-ring={i} className="absolute inset-0">
                  {ring.tools.map((t, j) => {
                    const a = (360 / ring.tools.length) * j + i * 17;
                    return (
                      <div
                        key={t.name}
                        className="absolute top-1/2 left-1/2"
                        style={{ transform: `rotate(${a}deg) translateX(${ring.r * 50}cqw) rotate(${-a}deg)` }}
                      >
                        {/* zero-size box at the orbit point: counter-rotation pivots exactly there */}
                        <div data-upright className="relative size-0">
                          <button
                            type="button"
                            aria-label={t.name}
                            onPointerEnter={() => enterTool(i, t)}
                            onPointerLeave={leaveTool}
                            onFocus={() => enterTool(i, t)}
                            onBlur={leaveTool}
                            onClick={() => enterTool(i, t)}
                            className="group/p pointer-events-auto absolute top-1/2 left-1/2 grid size-[clamp(24px,6.2cqw,52px)] -translate-1/2 place-items-center rounded-full border border-ink/10 bg-white shadow-[0_6px_18px_rgba(14,14,14,.12)] transition-transform duration-300 hover:z-10 hover:scale-[1.35] focus-visible:scale-[1.35]"
                          >
                            {t.icon ? (
                              <svg viewBox="0 0 24 24" className="size-[52%]" aria-hidden>
                                <path d={t.icon.path} fill={fill(t.icon.hex)} />
                              </svg>
                            ) : (
                              <span className="font-mono text-[clamp(9px,1.9cqw,15px)] font-medium">{t.mono}</span>
                            )}
                            <span className="label pointer-events-none absolute top-full mt-1.5 hidden rounded-sm bg-ink px-1.5 py-0.5 text-[9px] whitespace-nowrap text-paper group-hover/p:block group-focus-visible/p:block">
                              {t.name}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                </div>
              </div>
            ))}

            {/* Core */}
            <div data-core-wrap className="pointer-events-none absolute inset-0">
            <div
              data-core
              className="absolute top-1/2 left-1/2 grid size-[18cqw] -translate-1/2 place-items-center rounded-full bg-ink text-paper shadow-[0_0_0_10px_rgba(0,147,111,.14)]"
            >
              <span className="text-[6cqw] font-bold tracking-[-0.05em]">SF</span>
            </div>
            </div>
          </div>
        </div>
      </div>

      {/* Techniques: no logos, so they sit as a chip belt */}
      <div className="grid-12 mt-14">
        <div className="col-span-12 border-t border-ink/15 pt-5">
          <p className="label mb-3 text-muted">Techniques</p>
          <ul className="flex flex-wrap gap-2">
            {TECHNIQUES.map((t) => (
              <li
                key={t}
                className="rounded-full border border-ink/20 px-3.5 py-1.5 text-[15px] transition-colors hover:border-accent hover:bg-accent hover:text-paper"
              >
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
