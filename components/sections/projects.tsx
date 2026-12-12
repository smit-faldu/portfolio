"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { contact, projects } from "@/content/site";
import { GraphViz, PapersViz, PitchViz, RouterViz, VoiceViz } from "@/components/visuals/project-visuals";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// 04 / WORK — Bento grid. Rounded tiles on ink, hot-pink accent.
// Each tile runs a live diagram of its project that responds to the cursor.
// Scroll: tiles open with a clip-path wipe.

const LAYOUT: Record<string, { span: string; viz: React.ComponentType }> = {
  clouddash: { span: "md:col-span-7 md:row-span-2", viz: RouterViz },
  graphrag: { span: "md:col-span-5 md:row-span-2", viz: GraphViz },
  voice: { span: "md:col-span-5", viz: VoiceViz },
  "mock-pitch": { span: "md:col-span-4", viz: PitchViz },
  arxiv: { span: "md:col-span-3", viz: PapersViz },
};

export function Projects() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((t, i) =>
          gsap.from(t, {
            clipPath: "inset(18% 18% 18% 18% round 40px)",
            opacity: 0,
            duration: 1.1,
            delay: (i % 3) * 0.08,
            ease: "expo.out",
            scrollTrigger: { trigger: t, start: "top 88%" },
          }),
        );
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="work"
      aria-labelledby="work-title"
      className="bg-ink pt-6 pb-20 text-paper [--color-accent:var(--color-pink)] [--color-muted:#8f8d87] md:pb-28"
    >
      <div className="grid-12 label items-baseline">
        <span className="col-span-6 md:col-span-3">04 / Work</span>
        <span className="col-span-6 text-right text-muted md:col-span-3 md:col-start-10">Move your cursor over the tiles</span>
      </div>

      <div className="grid-12 mt-14 mb-10 items-end gap-y-4 md:mt-20 md:mb-14">
        <h2
          id="work-title"
          className="col-span-12 text-[clamp(56px,9vw,150px)] leading-[0.9] font-semibold tracking-[-0.05em] md:col-span-8"
        >
          Selected work <sup className="align-super text-[0.28em] font-normal tracking-normal text-accent">(05)</sup>
        </h2>
        <p className="col-span-12 max-w-[38ch] text-[17px] leading-snug text-muted md:col-span-4">
          Agent systems, graph retrieval and real-time voice. Each tile runs a small live model of how the project works.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-3 px-[clamp(16px,3vw,48px)] md:auto-rows-[minmax(300px,auto)]">
        {projects.map((p, i) => {
          const { span, viz: Viz } = LAYOUT[p.slug];
          return (
            <article
              key={p.slug}
              data-tile
              className={`group relative col-span-12 flex flex-col gap-5 overflow-hidden rounded-[22px] border border-paper/10 bg-[#161616] p-5 transition-colors duration-300 hover:border-accent/60 md:p-6 ${span}`}
            >
              <div className="label flex items-baseline justify-between text-[11px] text-muted">
                <span>
                  <span className="text-accent">P/{String(i + 1).padStart(2, "0")}</span> · {p.kind}
                </span>
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent">
                  ↗
                </span>
              </div>

              <div className="min-h-[170px] flex-1">
                <Viz />
              </div>

              <div>
                <h3 className="text-[clamp(22px,2vw,30px)] leading-[1.05] font-semibold tracking-[-0.03em]">
                  <a href={p.repo ?? contact.github} target="_blank" rel="noreferrer" className="after:absolute after:inset-0 focus-visible:outline-none after:rounded-[22px] focus-visible:after:outline-2 focus-visible:after:outline-accent">
                    {p.title}
                  </a>
                </h3>
                <p className="mt-2 max-w-[52ch] text-[15px] leading-snug text-paper/75">{p.blurb}</p>
                <ul className="label mt-4 flex flex-wrap gap-1.5 text-[10px]">
                  {p.facts.map((f) => (
                    <li key={f} className="rounded-full border border-paper/20 px-2.5 py-1">
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
