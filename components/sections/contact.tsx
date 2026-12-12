"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { siGithub } from "simple-icons";
import { contact, person } from "@/content/site";
import { useYear } from "@/lib/use-year";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// 06 / CONTACT — Aurora glow. Deep navy, almost no furniture: a quiet, cinematic finale.
// Light: violet + red aurora blobs; one trails the cursor, two drift on their own.
// Cursor: the same light colours the big type it passes over (gradient clipped to text,
// centred on the pointer). Touch / no hover: the light wanders on its own.
// Scroll: lines rise out of a mask while the aurora fades up.

const LIT =
  "bg-clip-text text-transparent [background-image:radial-gradient(circle_var(--lr,32vw)_at_var(--lx,50%)_var(--ly,50%),var(--color-flare)_0%,var(--color-violet)_38%,var(--color-paper)_78%)]";

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const year = useYear();

  useGSAP(
    () => {
      const el = root.current!;
      const lit = [...el.querySelectorAll<HTMLElement>("[data-lit]")];
      const follow = el.querySelector<HTMLElement>("[data-follow]")!;
      const target = { x: el.clientWidth * 0.5, y: el.clientHeight * 0.4 };
      const light = { ...target };

      // Paint the light position into each lit text block, in that block's own coordinates.
      const paint = () => {
        const s = el.getBoundingClientRect();
        follow.style.transform = `translate(${light.x}px, ${light.y}px)`;
        for (const t of lit) {
          const r = t.getBoundingClientRect();
          t.style.setProperty("--lx", `${light.x - (r.left - s.left)}px`);
          t.style.setProperty("--ly", `${light.y - (r.top - s.top)}px`);
        }
      };

      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", hover: "(hover: hover)" },
        (ctx) => {
          const { motion, hover } = ctx.conditions!;
          if (!motion) {
            paint(); // static light, centred
            return;
          }

          // Entry: lines rise from their masks, aurora brightens.
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 70%" } });
          tl.from("[data-rise]", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.08 })
            .from("[data-aurora]", { opacity: 0, scale: 0.6, duration: 1.8, ease: "power2.out" }, 0)
            .from("[data-fade]", { opacity: 0, y: 16, duration: 0.8, stagger: 0.06 }, 0.4);

          // Ambient drift for the two free blobs.
          gsap.to("[data-drift='a']", { xPercent: 30, yPercent: -20, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1 });
          gsap.to("[data-drift='b']", { xPercent: -25, yPercent: 25, duration: 11, ease: "sine.inOut", yoyo: true, repeat: -1 });

          // Light follows the cursor with lag; without hover it wanders on a slow loop.
          let wander: gsap.core.Tween | null = null;
          const onMove = (e: PointerEvent) => {
            const s = el.getBoundingClientRect();
            target.x = e.clientX - s.left;
            target.y = e.clientY - s.top;
          };
          if (hover) {
            el.addEventListener("pointermove", onMove);
          } else {
            wander = gsap.to(target, {
              keyframes: [
                { x: el.clientWidth * 0.15, y: el.clientHeight * 0.3 },
                { x: el.clientWidth * 0.85, y: el.clientHeight * 0.45 },
                { x: el.clientWidth * 0.5, y: el.clientHeight * 0.2 },
              ],
              duration: 12,
              ease: "sine.inOut",
              repeat: -1,
            });
          }

          // Only run the per-frame paint while the section is on screen.
          const tick = () => {
            light.x += (target.x - light.x) * 0.08;
            light.y += (target.y - light.y) * 0.08;
            paint();
          };
          ScrollTrigger.create({
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
          });
          return () => {
            el.removeEventListener("pointermove", onMove);
            wander?.kill();
            gsap.ticker.remove(tick);
          };
        },
      );
    },
    { scope: root },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${contact.email}`;
    }
  };

  return (
    <section
      ref={root}
      id="contact"
      aria-labelledby="contact-title"
      className="relative isolate overflow-hidden bg-night pt-6 text-paper [--color-accent:var(--color-violet)] [--color-muted:#8b8fae]"
    >
      {/* Aurora */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div data-aurora className="absolute inset-0">
          <div
            data-drift="a"
            className="absolute top-[-10%] left-[-10%] size-[60vw] rounded-full bg-[radial-gradient(circle,var(--color-violet)_0%,transparent_65%)] opacity-35 blur-[80px]"
          />
          <div
            data-drift="b"
            className="absolute right-[-15%] bottom-[-20%] size-[55vw] rounded-full bg-[radial-gradient(circle,var(--color-flare)_0%,transparent_65%)] opacity-25 blur-[90px]"
          />
          <div data-follow className="absolute top-0 left-0">
            <div className="size-[44vw] -translate-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-flare)_70%,var(--color-violet))_0%,transparent_62%)] opacity-40 blur-[70px] md:size-[30vw]" />
          </div>
        </div>
        {/* Vignette keeps the edges deep */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--color-night)_100%)]" />
      </div>

      <div className="grid-12 label items-baseline text-muted">
        <span className="col-span-6 md:col-span-3">06 / Contact</span>
        <span className="col-span-6 text-right md:col-span-3 md:col-start-10">Open to work<span className="hidden md:inline"> &amp; collabs</span></span>
      </div>

      <div className="grid-12 mt-[clamp(64px,12vh,140px)]">
        <h2
          id="contact-title"
          className="col-span-12 text-[21vw] leading-[0.88] font-bold tracking-[-0.055em] md:text-[18.5vw]"
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-rise data-lit className={`block ${LIT}`}>
              Let’s talk.
            </span>
          </span>
        </h2>
      </div>

      <div className="grid-12 mt-[clamp(40px,8vh,96px)] items-end gap-y-10">
        <div className="col-span-12 md:col-span-9">
          <p data-fade className="label text-muted">
            Say hello — best way to reach me
          </p>
          <span className="mt-3 block overflow-hidden pb-[0.08em]">
            <a
              data-rise
              data-lit
              href={`mailto:${contact.email}`}
              className={`block text-[clamp(24px,5.4vw,92px)] leading-[1.05] font-semibold tracking-[-0.035em] break-all md:break-normal ${LIT} [--lr:24vw]`}
            >
              {contact.email}
            </a>
          </span>
          <div data-fade className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={copy}
              className="label rounded-full border border-paper/25 bg-paper/5 px-5 py-3 text-[12px] backdrop-blur-sm transition-colors hover:border-accent hover:bg-accent/20"
            >
              {copied ? "Copied ✓" : "Copy email"}
            </button>
            <a
              href={`mailto:${contact.email}`}
              className="label rounded-full bg-paper px-5 py-3 text-[12px] text-night transition-colors hover:bg-accent hover:text-paper"
            >
              Write me ↗
            </a>
          </div>
          <span aria-live="polite" className="sr-only">
            {copied ? "Email copied to clipboard" : ""}
          </span>
        </div>

        <ul data-fade className="col-span-12 border-t border-paper/15 md:col-span-3">
          {[
            { label: "GitHub", href: contact.github, icon: siGithub.path },
            { label: "LinkedIn", href: contact.linkedin },
          ].map((l) => (
            <li key={l.label} className="border-b border-paper/15">
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between py-4 text-[20px] font-medium tracking-[-0.02em] transition-colors hover:text-accent"
              >
                <span className="flex items-center gap-3">
                  {l.icon ? (
                    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden>
                      <path d={l.icon} />
                    </svg>
                  ) : (
                    <span aria-hidden className="grid size-5 place-items-center rounded-[4px] bg-current text-[11px] font-bold">
                      <span className="text-night">in</span>
                    </span>
                  )}
                  {l.label}
                </span>
                <span aria-hidden className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <footer className="mt-[clamp(72px,14vh,160px)] border-t border-paper/10 py-5">
        <div className="grid-12 label items-baseline gap-y-2 text-[11px] text-muted">
          <span className="col-span-12 md:col-span-6">
            © {year} {person.name} — {person.location}
          </span>
          <span className="col-span-8 md:col-span-4">Designed &amp; built from scratch</span>
          <a href="#top" className="col-span-4 text-right transition-colors hover:text-paper md:col-span-2">
            Back to top ↑
          </a>
        </div>
      </footer>
    </section>
  );
}
