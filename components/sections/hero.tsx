"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { contact, person } from "@/content/site";
import { useYear } from "@/lib/use-year";

gsap.registerPlugin(useGSAP);

// 01 / SIGNAL — Kinetic + Oversized + Variable typography over a grainy "signal" field.
// Background: samurai-poster palette (cream haze, sage teal, gold, poppy red) blurred into
// a mesh; poppy/orange rings ripple out from under the name like a broadcast signal; film
// grain + halftone dots on top. Haze blobs lean gently toward the pointer.
// Figure: a Roman marble head (The Met, CC0) blended into the field by luminosity, with a
// horizontal motion-smear trail; moving the cursor faster smears it harder.
// The name "streams in" like LLM tokens: each letter resolves from thin/narrow
// to heavy/wide on the variable font axes, then reacts to the pointer.
const LINES = person.name.toUpperCase().split(" ");
const REST = { w: 800, d: 100 };
const THIN = { w: 200, d: 75 };

// Statement: key phrases get a poppy marker that cycles on its own (not cursor-driven),
// like attention moving across the sentence.
const STATEMENT: { text: string; key?: boolean; muted?: boolean }[] = [
  { text: `${person.role} building agentic systems: ` },
  { text: "multi-agent workflows", key: true },
  { text: ", " },
  { text: "RAG & GraphRAG", key: true },
  { text: ", and " },
  { text: "real-time voice", key: true },
  { text: "." },
  { text: " Now bringing conversation to 3D personas at Mimic Productions.", muted: true },
];



const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const year = useYear();

  useGSAP(
    () => {
      const letters = gsap.utils.toArray<HTMLElement>("[data-letter]");
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ delay: 0.2 });
        // fromTo, not from: GSAP misreads the end value of inline CSS variables.
        tl.fromTo(letters, { "--w": THIN.w, "--d": THIN.d, opacity: 0, yPercent: 12 }, {
          "--w": REST.w,
          "--d": REST.d,
          opacity: 1,
          yPercent: 0,
          duration: 0.9,
          ease: "expo.out",
          stagger: { each: 0.07 },
        })
          .from("[data-cursor]", { opacity: 0, duration: 0.01 }, 0.2)
          .from("[data-fade]", { opacity: 0, y: 8, duration: 0.6, ease: "power2.out", stagger: 0.06 }, "-=0.5")
          .fromTo(
            "[data-word]",
            { opacity: 0, yPercent: 60, filter: "blur(8px)" },
            { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: 0.7, ease: "power3.out", stagger: 0.03 },
            0.5,
          )
          .add(() => root.current?.setAttribute("data-ready", ""))
          .add(markerLoop());

        // Marker sweeps in left→right, holds, wipes out to the right, moves to the next phrase.
        function markerLoop() {
          const loop = gsap.timeline({ repeat: -1 });
          for (const k of gsap.utils.toArray<HTMLElement>("[data-key]")) {
            loop
              .set(k, { backgroundPosition: "0% 0%", backgroundSize: "0% 100%" })
              .to(k, { backgroundSize: "100% 100%", duration: 0.55, ease: "power2.inOut" })
              .set(k, { backgroundPosition: "100% 0%" }, "+=1.4")
              .to(k, { backgroundSize: "0% 100%", duration: 0.45, ease: "power2.in" });
          }
          return loop;
        }

        // Pointer: letters near the cursor thin and condense, like attention weights.
        const setters = letters.map((el) => ({
          el,
          w: gsap.quickTo(el, "--w", { duration: 0.5, ease: "power3.out" }),
          d: gsap.quickTo(el, "--d", { duration: 0.5, ease: "power3.out" }),
        }));
        const onMove = (e: PointerEvent) => {
          if (!root.current?.hasAttribute("data-ready")) return;
          for (const s of setters) {
            const r = s.el.getBoundingClientRect();
            const dist = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
            const t = Math.max(0, 1 - dist / 420); // 0 far, 1 on top
            s.w(REST.w - (REST.w - THIN.w) * t);
            s.d(REST.d - (REST.d - THIN.d) * t);
          }
        };
        // Signal rings breathe outward forever; haze blobs lean toward the pointer.
        gsap.to("[data-rings]", { scale: 1.08, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
        const haze = gsap.utils.toArray<HTMLElement>("[data-haze]").map((h, i) => ({
          x: gsap.quickTo(h, "x", { duration: 2, ease: "power2.out" }),
          y: gsap.quickTo(h, "y", { duration: 2, ease: "power2.out" }),
          k: i ? -40 : 60,
        }));
        const onHaze = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          haze.forEach((h) => (h.x(nx * h.k), h.y(ny * h.k)));
        };
        root.current!.addEventListener("pointermove", onHaze);

        // Smear: pointer speed stretches the figure's trail, then it settles back.
        const trails = gsap.utils.toArray<HTMLElement>("[data-trail]");
        let last = { x: 0, t: 0 };
        let energy = 0;
        const onSmear = (e: PointerEvent) => {
          const now = performance.now();
          const v = Math.abs(e.clientX - last.x) / Math.max(16, now - last.t); // px per ms
          last = { x: e.clientX, t: now };
          energy = Math.min(1, energy + v * 0.25);
        };
        root.current!.addEventListener("pointermove", onSmear);
        const smearTick = () => {
          if (energy < 0.002) return;
          energy *= 0.94;
          trails.forEach((t) => {
            const n = Number(t.dataset.trail);
            gsap.set(t, { xPercent: -n * (9 + energy * 14), scaleX: 1.08 + energy * 0.25, filter: `blur(${5 + energy * 10}px)` });
          });
        };
        gsap.ticker.add(smearTick);
        const onLeave = () => setters.forEach((s) => (s.w(REST.w), s.d(REST.d)));
        const el = root.current!;
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
          el.removeEventListener("pointermove", onHaze);
          el.removeEventListener("pointermove", onSmear);
          gsap.ticker.remove(smearTick);
        };
      });
    },
    { scope: root },
  );

  return (
    <header
      ref={root}
      className="relative isolate flex min-h-svh flex-col justify-between overflow-hidden bg-haze pt-5 pb-4 md:pb-6"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div data-haze="0" className="absolute -top-[25%] -left-[20%] size-[75vw] rounded-full bg-[radial-gradient(circle,var(--color-sage)_0%,transparent_62%)] opacity-75 blur-[70px]" />
        <div data-haze="1" className="absolute -top-[15%] -right-[15%] size-[60vw] rounded-full bg-[radial-gradient(circle,#f3c46a_0%,transparent_60%)] opacity-70 blur-[70px]" />
        {/* Signal rings: ripple out from below the name */}
        <div
          data-rings
          className="absolute -bottom-[60vw] left-1/2 size-[150vw] -translate-x-1/2 rounded-full opacity-95 blur-[7px] [background:repeating-radial-gradient(circle,var(--color-poppy)_0_3vw,#f2742b_4.6vw,#f6c56f_6vw,#f2742b_7.2vw,var(--color-poppy)_8.6vw)] [mask-image:radial-gradient(circle,#000_34%,transparent_66%)] md:-bottom-[72vw] md:size-[125vw]"
        />
        {/* Figure: marble head, tinted by the field behind it, smear trail to the left */}
        <div className="absolute top-[7%] right-[4%] aspect-[836/991] h-[21svh] md:top-auto md:right-auto md:bottom-[17%] md:left-[19%] md:h-[60svh]">
          {[3, 2, 1].map((n) => (
            <div
              key={n}
              data-trail={n}
              className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,#000_70%)]"
              style={{ filter: "blur(5px)", opacity: 0.22 + 0.12 * (3 - n), transform: `translateX(${-n * 9}%) scaleX(1.08)`, transformOrigin: "right center" }}
            >
              <Image src="/marble-head.webp" alt="" fill sizes="40vw" className="object-contain" />
            </div>
          ))}
          <div className="absolute inset-0 mix-blend-luminosity [mask-image:linear-gradient(to_bottom,#000_80%,transparent)]">
            <Image src="/marble-head.webp" alt="" fill priority sizes="40vw" className="object-contain contrast-[1.15]" />
          </div>
          <span className="label absolute -top-6 left-0 hidden text-[10px] text-ink/60 md:block">
            Fig. 01 — Marble head of a youth, ca. 41–54 CE · The Met (CC0)
          </span>
        </div>
        {/* Halftone dots + film grain */}
        <div className="absolute inset-0 opacity-20 mix-blend-multiply [background-image:radial-gradient(circle,#0e0e0e_0.6px,transparent_1px)] [background-size:4px_4px] [mask-image:linear-gradient(to_bottom,transparent_25%,#000_85%)]" />
        <div className="absolute inset-0 opacity-[0.22] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
      </div>
      {/* Top rail: identity + nav */}
      <nav aria-label="Primary" className="grid-12 label items-baseline text-ink">
        <span data-fade className="col-span-6 md:col-span-3">
          Smit Faldu <span className="hidden text-muted md:inline">/ Portfolio ’{String(year).slice(-2)}</span>
        </span>
        <span data-fade className="hidden md:col-span-3 md:block text-muted">
          {person.location}, IN
        </span>
        <ul data-fade className="col-span-6 flex justify-end gap-5 md:gap-8">
          <li><a className="hover:bg-accent" href="#work">Work</a></li>
          <li><a className="hover:bg-accent" href="#experience">Experience</a></li>
          <li><a className="hover:bg-accent" href="#contact">Contact</a></li>
        </ul>
      </nav>

      {/* Middle: index + statement in open space */}
      <div className="grid-12 my-16 items-end gap-y-6">
        <p data-fade className="label col-span-12 md:col-span-2">01 / Signal</p>
        <p
          className="col-span-12 max-w-[34ch] text-[clamp(20px,2.1vw,30px)] leading-[1.15] font-medium tracking-[-0.01em] md:col-span-6 md:col-start-7"
        >
          {STATEMENT.map((seg, i) => {
            const words = seg.text.split(/(\s+)/).map((w, j) =>
              /^\s+$/.test(w) || !w ? w : (
                <span key={j} data-word className="inline-block">
                  {w}
                </span>
              ),
            );
            if (seg.key)
              return (
                <span
                  key={i}
                  data-key
                  className="bg-[linear-gradient(var(--color-accent),var(--color-accent))] bg-size-[0%_100%] bg-no-repeat [box-decoration-break:clone]"
                >
                  {words}
                </span>
              );
            return (
              <span key={i} className={seg.muted ? "text-muted" : undefined}>
                {words}
              </span>
            );
          })}
        </p>
      </div>

      {/* Bottom: the name, edge to edge */}
      <div>
        <div data-fade className="grid-12 label mb-3 items-baseline">
          <span className="col-span-12 flex flex-wrap gap-x-4 gap-y-1 md:col-span-8">
            {person.tags.map((t) => (
              <span key={t}>[{t}]</span>
            ))}
          </span>
          <a className="hidden col-span-4 justify-self-end hover:bg-accent md:block" href={`mailto:${contact.email}`}>
            Available — say hi ↗
          </a>
        </div>
        <h1
          aria-label={person.name}
          className="px-[clamp(8px,1.4vw,24px)] text-[34vw] md:text-[19.2vw] leading-[0.78] tracking-[-0.045em] select-none"
        >
          {LINES.map((word, i) => (
            <span key={word} aria-hidden className="block whitespace-nowrap md:inline">
              {[...word].map((ch, j) => (
                <span
                  key={j}
                  data-letter
                  className="inline-block"
                  style={{
                    fontVariationSettings: `"wght" var(--w), "wdth" var(--d), "opsz" 96`,
                    ["--w" as string]: REST.w,
                    ["--d" as string]: REST.d,
                  }}
                >
                  {ch}
                </span>
              ))}
              {i === 0 && <span className="hidden md:inline">&nbsp;</span>}
              {i === LINES.length - 1 && (
                <span
                  data-cursor
                  className="ml-[0.04em] inline-block h-[0.62em] w-[0.14em] animate-pulse bg-accent align-baseline"
                />
              )}
            </span>
          ))}
        </h1>
      </div>
    </header>
  );
}
