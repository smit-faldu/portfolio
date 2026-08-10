"use client";

import { useEffect, useRef } from "react";
import {
  Draggable,
  EASE,
  MOTION_OK,
  ScrollSmoother,
  gsap,
  useGSAP,
} from "@/lib/gsap";
import { navItems } from "@/content/site";

/**
 * Which of the sheet's two resting positions a release is heading for.
 *
 * `projected` is where the panel would coast to on its own, with the release
 * velocity already spent — not where the finger let go. That distinction is the
 * whole feel of the thing: a flick decides the outcome from a position a slow
 * drag would have returned from, so a small gesture produces a large, confident
 * result instead of the sheet arguing with you about whether you meant it.
 *
 * Returns a `y` in pixels: `0` open, `-travel` closed.
 */
export function snapTarget(projected: number, travel: number, commit = 0.5) {
  return projected > -travel * commit ? 0 : -travel;
}

if (process.env.NODE_ENV !== "production") {
  const H = 300;
  // Flicked up while wide open: the projection carries it past the threshold
  // even though the finger left from the open end.
  console.assert(snapTarget(-260, H) === -H, "flick up from open must close");
  // Let go at rest just past halfway — falls back open.
  console.assert(snapTarget(-140, H) === 0, "released past half must reopen");
  // Barely moved. Nothing should happen.
  console.assert(snapTarget(-8, H) === 0, "a nudge must return open");
}

/**
 * The section index, as a sheet you can throw.
 *
 * Below `md` the numbered entries collapse behind this panel rather than
 * shrinking into an unusable row. It is the one surface on this site a finger
 * can actually take hold of, so it is built the way a physical thing behaves:
 *
 *   • It arrives from under the masthead and leaves the same way. A panel that
 *     appears in place has come from nowhere, and there is nowhere to put it
 *     back.
 *   • While you drag, it is glued to your finger and the scrim behind it
 *     tracks the whole way — not a state change announced once at the end.
 *   • Past the open position it resists progressively instead of stopping dead,
 *     because a hard stop reads as broken and resistance reads as "there is
 *     nothing more here".
 *   • On release it keeps your velocity. There is no seam where dragging stops
 *     and animating starts.
 *   • It can be grabbed and reversed at any instant, including mid-close. It
 *     never has to finish what it started before it will listen to you again.
 *
 * All of that hangs off one paused, linear timeline whose progress is the single
 * source of truth for the panel, the scrim and the entries at once. A drag
 * scrubs it; a tap on the masthead trigger tweens it. Because progress is
 * shared, interrupting either with the other continues from wherever the sheet
 * actually is rather than from wherever it was supposed to be by now.
 *
 * Nothing here is available to a reader who asked for less motion: that path
 * cross-fades and skips the gesture entirely. The component still mounts, and
 * Escape, focus containment and the scroll lock work identically on both paths.
 */
export function SectionSheet({
  id,
  open,
  onClose,
}: {
  id: string;
  open: boolean;
  onClose: () => void;
}) {
  const clip = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  /** Set by `useGSAP` once the timeline exists; called when `open` flips. */
  const drive = useRef<((to: 0 | 1) => void) | null>(null);

  useGSAP(
    () => {
      const clipEl = clip.current!;
      const panelEl = panel.current!;
      const scrimEl = scrim.current!;
      const entries = gsap.utils.toArray<HTMLElement>(list.current!.children);
      const mm = gsap.matchMedia();

      /**
       * Whether the sheet can currently be reached — by a pointer, by the tab
       * key, or by a screen reader.
       *
       * Driven by where the sheet actually *is*, never by whether it is supposed
       * to be open, and this is the distinction that makes interruption real. A
       * sheet is still on screen for the whole of its close, and if it has been
       * made unreachable the instant the state flipped then it cannot be caught
       * and pulled back — which is the one thing the whole component exists to
       * allow. It stops being reachable when it has finished leaving.
       */
      const setReach = (reachable: boolean) => {
        clipEl.inert = !reachable;
        clipEl.style.pointerEvents = reachable ? "auto" : "none";
      };

      /*
       * Reduced motion: the sheet is a cross-fade, and there is nothing to
       * grab. Travel is what was objected to, so travel is what goes — the
       * panel still materialises, it just does not arrive from anywhere.
       */
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(panelEl, { yPercent: 0 });
        gsap.set(entries, { opacity: 1, y: 0 });
        gsap.set([panelEl, scrimEl], { autoAlpha: open ? 1 : 0 });
        setReach(open);

        drive.current = (to) => {
          // Nothing to catch mid-flight on this path, so reachability can follow
          // the request directly.
          setReach(to === 1);
          gsap.to([panelEl, scrimEl], {
            autoAlpha: to,
            duration: 0.2,
            ease: "none",
            overwrite: true,
          });
        };

        return () => {
          drive.current = null;
        };
      });

      mm.add(MOTION_OK, () => {
        /*
         * Linear and paused. Linear because a drag needs progress to *be* the
         * position — an eased timeline scrubbed by a finger slides faster and
         * slower than the finger does, which is precisely the 1:1 contract
         * being broken. The easing lives on the tap path instead, which tweens
         * this timeline's progress rather than playing it.
         *
         * One timeline for all three moving parts, so the panel, the scrim and
         * the entries cannot disagree about how open the sheet is.
         */
        const tl = gsap
          .timeline({
            paused: true,
            defaults: { ease: "none" },
            // The threshold, rather than `> 0`, because a close lands on a
            // progress of 0 give or take a rounding error.
            onUpdate: () => setReach(tl.progress() > 0.002),
          })
          .fromTo(
            panelEl,
            { yPercent: -100 },
            { yPercent: 0, duration: 1 },
            0,
          )
          .fromTo(scrimEl, { opacity: 0 }, { opacity: 1, duration: 1 }, 0)
          .fromTo(
            entries,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.55, stagger: 0.07 },
            0.15,
          );

        /*
         * Draggable tracks a hidden proxy rather than the panel itself.
         *
         * Both the drag and the timeline want to write `y`, and if they both do
         * it they fight over the same frame. Giving the drag its own object to
         * move — and mapping that object's position onto timeline progress —
         * leaves exactly one writer for the panel. `trigger` is still the
         * panel, so it is the panel you grab.
         */
        const proxy = document.createElement("div");

        /**
         * The panel's own height, and therefore the drag's full travel.
         *
         * Read at press rather than cached: a press is the last moment before a
         * drag and layout is settled, which makes every resize, orientation
         * change and address-bar collapse correct for free — and saves keeping
         * a ResizeObserver in step with the bounds.
         */
        let travel = panelEl.offsetHeight || 1;

        const toProgress = (y: number) => gsap.utils.clamp(0, 1, 1 + y / travel);

        const draggable = Draggable.create(proxy, {
          trigger: panelEl,
          type: "y",
          // Declared at construction as well as refreshed on every press:
          // `edgeResistance` has nothing to resist against until Draggable has
          // seen a `bounds`, and the first press is already too late for the
          // first drag of that press.
          bounds: { minY: -travel, maxY: 0 },
          // Links inside stay tappable: below `minimumMovement` this is a click,
          // above it a drag, and the entries are anchors either way.
          dragClickables: true,
          allowContextMenu: true,
          /*
           * Roughly ten pixels of hysteresis before a drag is committed to.
           * Under it, a tap that wandered slightly is still a tap — without it
           * every slightly imprecise finger nudges the sheet.
           */
          minimumMovement: 10,
          /*
           * Below the open position the sheet resists rather than stopping: a
           * quarter of the finger's travel gets through, and less the further
           * past the edge you push. Real things slow before they stop.
           */
          edgeResistance: 0.75,
          inertia: true,

          onPress() {
            /*
             * Take over from wherever the sheet actually is. The tap tween is
             * killed rather than allowed to finish, and the proxy is moved to
             * the panel's live position, so a sheet caught mid-close follows
             * the finger from that exact point instead of jumping to where the
             * logical state says it should be.
             */
            gsap.killTweensOf(tl);
            travel = panelEl.offsetHeight || 1;
            gsap.set(proxy, { y: -travel * (1 - tl.progress()) });
            // Re-applies bounds *and* re-reads the proxy's new position, since
            // `applyBounds` runs a full update when handed a new object.
            this.applyBounds({ minY: -travel, maxY: 0 });
          },

          onDrag() {
            tl.progress(toProgress(this.y));
          },

          // The inertia tween moves the proxy, so progress has to keep being
          // read off it — otherwise the settle would be invisible.
          onThrowUpdate() {
            tl.progress(toProgress(this.y));
          },

          snap(projected: number) {
            return snapTarget(projected, travel);
          },

          onThrowComplete() {
            if (tl.progress() < 0.5) onClose();
          },

          // A drag that ended below the threshold without enough velocity to
          // throw still has to commit somewhere.
          onRelease() {
            if (!this.isThrowing && tl.progress() < 0.5) onClose();
          },
        })[0];

        /*
         * The tap path. Mirrored easing, so the return journey is the outbound
         * one played backwards rather than a different move that happens to end
         * up in the same place.
         *
         * `overwrite` is what makes tapping Index and then Close immediately
         * work: the second tween replaces the first and starts from the live
         * progress, so the sheet reverses from where it is. Nothing waits for
         * anything to finish.
         */
        drive.current = (to) => {
          if (tl.progress() === to && !gsap.isTweening(tl)) return;
          gsap.to(tl, {
            progress: to,
            duration: to === 1 ? 0.55 : 0.45,
            ease: to === 1 ? EASE : "power3.in",
            overwrite: true,
          });
        };

        // React state is the source of truth, and it may already be `true` by
        // the time this media query matches.
        tl.progress(open ? 1 : 0);

        return () => {
          drive.current = null;
          draggable.kill();
          tl.kill();
        };
      });

      return () => mm.revert();
    },
    // Deliberately no `open` dependency: this builds the machine once, and the
    // effect below drives it. Rebuilding on every toggle would throw away the
    // in-flight progress that makes interruption work at all.
    { scope: clip },
  );

  useEffect(() => {
    drive.current?.(open ? 1 : 0);
  }, [open]);

  /*
   * Modal in spirit: Escape closes, and the page underneath holds still.
   *
   * Two locks, because there are two scrollers. With ScrollSmoother running the
   * body is not the thing that scrolls, so hiding its overflow does nothing and
   * the smoother has to be paused; without it — reduced motion, or before
   * hydration — the overflow is the only lock there is.
   */
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ScrollSmoother.get()?.paused(true);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      ScrollSmoother.get()?.paused(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    /*
     * A sibling of the masthead, not a child of it. Once the bar is scrolled it
     * carries `backdrop-filter`, and a filter makes an element the containing
     * block for its fixed-position descendants — nested inside, this panel's
     * `inset` would resolve against the 68px-tall bar instead of the viewport
     * and collapse to a strip. `z-40` keeps it above the drafting rules and
     * below the bar, so the Close control stays reachable while it is open.
     */
    <div
      id={id}
      ref={clip}
      /*
       * Deliberately constant, and deliberately not `!open`.
       *
       * Reachability is owned by `setReach`, off the sheet's real position —
       * binding it to `open` here would take the sheet away the instant the
       * state flipped, mid-close, and there would be nothing left to grab. A
       * constant prop is set once at mount and then never diffed again, so this
       * is only the pre-hydration state: closed, and out of the tab order until
       * there is JavaScript to open it.
       */
      inert
      className="sheet-clip z-40 md:hidden"
    >
      <div ref={scrim} aria-hidden className="sheet-scrim" onClick={onClose} />

      <div ref={panel} className="sheet-panel">
        <ul ref={list} className="shell flex flex-col pt-6">
          {navItems.map((item) => (
            <li key={item.id} className="border-b border-[var(--rule)]">
              <a
                href={`#${item.id}`}
                onClick={onClose}
                className="flex items-baseline gap-5 py-6"
              >
                <span className="t-meta-sm text-signal tabular-nums">
                  §{item.ordinal}
                </span>
                <span className="t-h3">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="flex justify-center py-4">
          <span aria-hidden className="sheet-grip" />
        </div>
      </div>
    </div>
  );
}
