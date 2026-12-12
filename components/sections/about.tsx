"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { education, experience, person } from "@/content/site";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// 02 / PROFILE — Editorial composition. A magazine feature page on ink:
// running header, hanging pull-quote, fact sidebar, two-column body with drop cap.
// Motion is scroll-driven: quote words rise through a mask, body words "ink in" as you read.
// Cursor: a reading loupe over the quote reveals it in orange inside a ringed lens.

const FACTS = [
  { k: "Based", v: person.location },
  { k: "Now", v: `${experience[0].role}, ${experience[0].company}` },
  { k: "Before", v: `${experience[1].role}, ${experience[1].company}` },
  { k: "Studying", v: `${education[0].degree}, SAL Institute` },
  { k: "Ships on", v: "Docker · GCP Cloud Run" },
];

// Summary as two editorial paragraphs: what he builds, then what he's doing now.
const sentences = person.summary.split(/(?<=\.)\s+/);
const PARAGRAPHS = [sentences.slice(0, 2).join(" "), sentences.slice(2).join(" ")];

const words = (text: string, attr: string) =>
  text.split(/(\s+)/).map((w, i) =>
    /^\s+$/.test(w) ? w : (
      <span key={i} {...{ [attr]: "" }}>
        {w}
      </span>
    ),
  );

const quoteWords = person.quote.split(" ").map((w, i) => (
  <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-top">
    <span data-q className="inline-block">
      {w}&nbsp;
    </span>
  </span>
));

export function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-q]", {
          yPercent: 110,
          duration: 1,
          ease: "expo.out",
          stagger: 0.04,
          scrollTrigger: { trigger: "[data-quote]", start: "top 80%" },
        });
        gsap.from("[data-hang]", {
          scale: 0.4,
          opacity: 0,
          duration: 0.8,
          ease: "back.out(2)",
          scrollTrigger: { trigger: "[data-quote]", start: "top 80%" },
        });
        gsap.fromTo(
          "[data-b]",
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: "[data-body]", start: "top 85%", end: "bottom 90%", scrub: 0.6 },
          },
        );
        // Loupe: an orange copy of the quote, masked to a circle that trails the pointer.
        const quote = root.current!.querySelector<HTMLElement>("[data-quote]")!;
        const lens = { x: gsap.quickTo(quote, "--x", { duration: 0.45, ease: "power3.out" }),
                       y: gsap.quickTo(quote, "--y", { duration: 0.45, ease: "power3.out" }) };
        const onMove = (e: PointerEvent) => {
          const r = quote.getBoundingClientRect();
          lens.x(e.clientX - r.left);
          lens.y(e.clientY - r.top);
        };
        const onEnter = (e: PointerEvent) => {
          const r = quote.getBoundingClientRect();
          gsap.set(quote, { "--x": e.clientX - r.left, "--y": e.clientY - r.top });
          gsap.to(quote, { "--r": 150, duration: 0.5, ease: "back.out(1.6)" });
        };
        const onLeave = () => gsap.to(quote, { "--r": 0, duration: 0.35, ease: "power2.in" });
        const hover = window.matchMedia("(hover: hover)").matches;
        if (hover) {
          quote.addEventListener("pointermove", onMove);
          quote.addEventListener("pointerenter", onEnter);
          quote.addEventListener("pointerleave", onLeave);
        }

        gsap.from("[data-fact]", {
          opacity: 0,
          x: -12,
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.07,
          scrollTrigger: { trigger: "[data-facts]", start: "top 80%" },
        });

        return () => {
          quote.removeEventListener("pointermove", onMove);
          quote.removeEventListener("pointerenter", onEnter);
          quote.removeEventListener("pointerleave", onLeave);
        };
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className="bg-ink pt-6 pb-16 text-paper md:pb-24 [--color-muted:#8f8d87] [--color-accent:var(--color-orange)]"
    >
      {/* Running header, like a magazine folio */}
      <div className="grid-12 label items-baseline border-b border-paper/20 pb-3">
        <span className="col-span-6 md:col-span-3">02 / Profile</span>
        <span className="hidden text-muted md:col-span-6 md:block md:text-center">Feature — The Engineer</span>
        <span className="col-span-6 text-right text-muted md:col-span-3">p. 02</span>
      </div>

      {/* Pull-quote headline with hanging punctuation */}
      <div className="grid-12 mt-20 md:mt-32">
        <h2 id="about-title" className="sr-only">
          About
        </h2>
        <blockquote
          data-quote
          className="relative col-span-12 text-[clamp(38px,6.4vw,104px)] leading-[1.02] font-normal tracking-[-0.03em] md:col-span-11 md:col-start-2"
          style={{ fontVariationSettings: `"opsz" 96`, ["--x" as string]: 0, ["--y" as string]: 0, ["--r" as string]: 0 }}
        >
          <span
            data-hang
            aria-hidden
            className="absolute top-[-0.12em] left-[-0.62em] hidden text-[1.9em] leading-none text-accent md:block"
          >
            “
          </span>
          <p>{quoteWords}</p>
          {/* Loupe layer: same text, orange, visible only inside the lens circle */}
          <p
            aria-hidden
            className="pointer-events-none absolute inset-0 text-accent"
            style={{
              maskImage: "radial-gradient(circle calc(var(--r) * 1px) at calc(var(--x) * 1px) calc(var(--y) * 1px), #000 98%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(circle calc(var(--r) * 1px) at calc(var(--x) * 1px) calc(var(--y) * 1px), #000 98%, transparent 100%)",
            }}
          >
            {quoteWords}
          </p>
          <span
            aria-hidden
            className="pointer-events-none absolute rounded-full border border-accent"
            style={{
              left: "calc(var(--x) * 1px)",
              top: "calc(var(--y) * 1px)",
              width: "calc(var(--r) * 2px)",
              height: "calc(var(--r) * 2px)",
              translate: "-50% -50%",
            }}
          />
        </blockquote>
      </div>

      {/* Sidebar + body */}
      <div className="grid-12 mt-20 gap-y-14 md:mt-28">
        <aside data-facts className="order-2 col-span-12 md:order-1 md:col-span-3">
          <p className="label mb-4 text-accent">At a glance</p>
          <dl>
            {FACTS.map((f) => (
              <div key={f.k} data-fact className="grid grid-cols-[80px_1fr] gap-3 border-t border-paper/20 py-3">
                <dt className="label pt-[3px] text-muted">{f.k}</dt>
                <dd className="text-[15px] leading-snug">{f.v}</dd>
              </div>
            ))}
          </dl>
        </aside>

        <div
          data-body
          className="order-1 col-span-12 text-[clamp(18px,1.35vw,21px)] leading-[1.55] md:order-2 md:col-span-8 md:col-start-5 md:columns-2 md:gap-[clamp(24px,3vw,48px)]"
        >
          {PARAGRAPHS.map((p, i) => {
            if (i > 0)
              return (
                <p key={i} className="mb-5 indent-8">
                  {words(p, "data-b")}
                </p>
              );
            const [first, ...rest] = p.split(" ");
            return (
              <p key={i} className="mb-5">
                <span
                  data-b
                  className="float-left mt-[0.08em] mr-3 text-[4.2em] leading-[0.78] font-bold tracking-[-0.04em] text-accent"
                >
                  {first}
                </span>
                {words(rest.join(" "), "data-b")}
              </p>
            );
          })}
        </div>
      </div>

      {/* Caption */}
      <div className="grid-12 label mt-16 text-muted">
        <p className="col-span-12 border-t border-paper/20 pt-3 md:col-span-8 md:col-start-5">
          Fig. 02 — Core stack: LangGraph · LlamaIndex · LiveKit · FastAPI
        </p>
      </div>
    </section>
  );
}
