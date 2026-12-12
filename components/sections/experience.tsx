"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { education, experience } from "@/content/site";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// 03 / RECORD — Swiss grid system. Strict 12-col table, flush-left, hairline rules.
// Accent: ultramarine. Scroll: rules draw left→right, rows rise in.
// Cursor: the hidden 12-col grid is exposed around the pointer with a column readout;
// hovered rows fill with ultramarine from the left.

const pad = (n: number) => String(n).padStart(2, "0");

type Row = { period: string; title: string; sub: string; place?: string; points?: string[] };

const JOBS: Row[] = experience.map((e) => ({ period: e.period, title: e.company, sub: e.role, place: e.place, points: e.points }));
const SCHOOLS: Row[] = education.map((e) => ({ period: e.period, title: e.school, sub: e.degree, place: e.place }));

function Table({ rows, start }: { rows: Row[]; start: number }) {
  return (
    <ol>
      {rows.map((r, i) => (
        <li key={r.title} data-row className="group relative">
          <span data-rule className="absolute top-0 left-0 h-px w-full origin-left bg-ink" />
          {/* Hover fill: wipes in from the left */}
          <span className="absolute inset-0 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:scale-x-100 motion-reduce:transition-none" />
          <div className="grid-12 relative gap-y-3 py-7 transition-colors duration-300 group-hover:text-paper md:py-9">
            <p data-cell className="label col-span-12 md:col-span-2 md:pt-2">
              <span className="text-accent group-hover:text-paper">{pad(start + i)}</span> · {r.period}
            </p>
            <h3
              data-cell
              className={`col-span-12 text-[clamp(26px,2.6vw,40px)] leading-[1] font-semibold tracking-[-0.03em] ${r.points ? "md:col-span-3" : "md:col-span-5"}`}
            >
              {r.title}
            </h3>
            <p data-cell className={`col-span-12 text-[17px] leading-snug ${r.points ? "md:col-span-3" : "md:col-span-4 md:col-start-9"}`}>
              {r.sub}
              {r.place && <span className="block text-muted group-hover:text-paper/70">{r.place}</span>}
            </p>
            {r.points && (
              <ul data-cell className="col-span-12 space-y-2 text-[15px] leading-[1.45] md:col-span-4">
                {r.points.map((p) => (
                  <li key={p} className="grid grid-cols-[18px_1fr]">
                    <span aria-hidden>–</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
      <li aria-hidden className="relative h-px">
        <span data-rule className="absolute top-0 left-0 h-px w-full origin-left bg-ink" />
      </li>
    </ol>
  );
}

export function Experience() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-rule]").forEach((el) =>
          gsap.from(el, {
            scaleX: 0,
            duration: 1.1,
            ease: "expo.inOut",
            scrollTrigger: { trigger: el, start: "top 90%" },
          }),
        );
        gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) =>
          gsap.from(row.querySelectorAll("[data-cell]"), {
            y: 24,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.08,
            scrollTrigger: { trigger: row, start: "top 85%" },
          }),
        );
        gsap.from("[data-big] > span", {
          yPercent: 100,
          duration: 1,
          ease: "expo.out",
          stagger: 0.03,
          scrollTrigger: { trigger: "[data-big]", start: "top 85%" },
        });

        // Grid reveal: column guides masked to a circle around the pointer + column readout.
        const el = root.current!;
        if (!window.matchMedia("(hover: hover)").matches) return;
        const x = gsap.quickTo(el, "--gx", { duration: 0.35, ease: "power3.out" });
        const y = gsap.quickTo(el, "--gy", { duration: 0.35, ease: "power3.out" });
        const readout = el.querySelector<HTMLElement>("[data-readout]")!;
        const cols = el.querySelectorAll<HTMLElement>("[data-col]");
        const onMove = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          x(e.clientX - r.left);
          y(e.clientY - r.top);
          let c = 0;
          cols.forEach((col, i) => {
            const b = col.getBoundingClientRect();
            if (e.clientX >= b.left - 12 && e.clientX <= b.right + 12) c = i + 1;
          });
          readout.textContent = `COL ${pad(c || 1)} / 12 · ${Math.round(e.clientX - r.left)},${Math.round(e.clientY - r.top)}`;
        };
        const onEnter = () => gsap.to(el, { "--gr": 240, duration: 0.5, ease: "power2.out" });
        const onLeave = () => gsap.to(el, { "--gr": 0, duration: 0.4, ease: "power2.in" });
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerenter", onEnter);
        el.addEventListener("pointerleave", onLeave);
        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerenter", onEnter);
          el.removeEventListener("pointerleave", onLeave);
        };
      });
    },
    { scope: root },
  );

  const mask =
    "radial-gradient(circle calc(var(--gr) * 1px) at calc(var(--gx) * 1px) calc(var(--gy) * 1px), #000 55%, transparent 100%)";

  return (
    <section
      ref={root}
      id="experience"
      aria-labelledby="experience-title"
      className="relative overflow-hidden bg-paper pt-6 pb-20 text-ink [--color-accent:var(--color-blue)] md:pb-32"
      style={{ ["--gx" as string]: 0, ["--gy" as string]: 0, ["--gr" as string]: 0 }}
    >
      {/* Exposed grid: 12 column guides, visible only near the pointer */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 grid-12 hidden md:grid"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} data-col className="h-full border-x border-accent/80 bg-accent/[0.08]" />
        ))}
      </div>
      <span
        data-readout
        aria-hidden
        className="label pointer-events-none absolute z-20 hidden bg-accent px-1.5 py-0.5 text-[10px] text-paper md:block"
        style={{
          left: "calc(var(--gx) * 1px + 14px)",
          top: "calc(var(--gy) * 1px + 14px)",
          opacity: "calc(var(--gr) / 240)",
        }}
      />

      <div className="grid-12 label items-baseline">
        <span className="col-span-6 md:col-span-3">03 / Record</span>
        <span className="col-span-6 text-right text-muted md:col-span-3 md:col-start-10">
          {pad(JOBS.length)} roles · {pad(SCHOOLS.length)} schools
        </span>
      </div>

      <div className="grid-12 mt-14 mb-12 md:mt-20 md:mb-16">
        <h2
          id="experience-title"
          data-big
          className="col-span-12 overflow-hidden text-[clamp(64px,12.5vw,200px)] leading-[0.86] font-bold tracking-[-0.055em]"
        >
          {"Experience".split("").map((ch, i) => (
            <span key={i} className="inline-block">
              {ch}
            </span>
          ))}
          <span className="inline-block text-accent">.</span>
        </h2>
      </div>

      {/* Column heads */}
      <div className="grid-12 label mb-3 hidden text-muted md:grid">
        <span className="col-span-2">No. · Period</span>
        <span className="col-span-3">Company</span>
        <span className="col-span-3">Role</span>
        <span className="col-span-4">Work</span>
      </div>
      <Table rows={JOBS} start={1} />

      <div className="grid-12 mt-20 mb-3 items-baseline md:mt-28">
        <h3 className="col-span-12 text-[clamp(28px,3vw,44px)] font-semibold tracking-[-0.03em] md:col-span-5">
          Education<span className="text-accent">.</span>
        </h3>
      </div>
      <Table rows={SCHOOLS} start={JOBS.length + 1} />
    </section>
  );
}
