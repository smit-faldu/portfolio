"use client";

import * as React from "react";
import { Accordion as AccordionPrimitive } from "radix-ui";

import { EASE, MOTION_OK, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * shadcn/ui Accordion, restyled for this design system.
 *
 * The stock chevron is replaced with a monospace +/− marker so the disclosure
 * reads as part of the document's notation rather than as a UI widget. Radix
 * still supplies the keyboard behaviour, the roles and the state.
 */

function Accordion({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  );
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("w-full", className)}
      {...props}
    />
  );
}

function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          // No `outline-none` here: the global focus-visible ring is the
          // keyboard affordance, and the colour shift alone would not be one.
          "group/trigger t-meta hit flex items-center gap-3 py-2 text-fg-2 transition-colors duration-300",
          "hover:text-fg-1 focus-visible:text-fg-1 disabled:pointer-events-none disabled:opacity-50",
          className,
        )}
        {...props}
      >
        <span
          aria-hidden
          className={cn(
            "press-sink relative grid size-4 shrink-0 place-items-center border border-[var(--edge)]",
            "text-signal transition-colors duration-300",
            "group-hover/trigger:border-[var(--signal-dim)]",
          )}
        >
          <span className="absolute h-px w-2 bg-current" />
          <span className="absolute h-2 w-px bg-current transition-transform duration-400 ease-[var(--ease-out)] group-aria-expanded/trigger:scale-y-0" />
        </span>
        {children}
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

/**
 * Disclosure that can change its mind mid-flight.
 *
 * The stock treatment animates height with `@keyframes`, and a keyframe cannot
 * start from a live value — it always plays from 0 to the full height or back.
 * Toggle twice in quick succession and the panel jumps to whichever end the new
 * animation begins at, because the height it was actually at when you clicked is
 * not something the animation is able to know.
 *
 * A tween does know. `overwrite` replaces the running one and picks up the
 * measured current height, so a reversal continues from where the panel is
 * rather than restarting — the same principle the section sheet is built on,
 * applied to the one other thing on this page that animates open.
 *
 * `forceMount` is what makes it possible: it pins Radix's internal `isOpen`
 * true, which stops the primitive applying `hidden` and unmounting the children
 * out from under an exit animation it has no way to detect. `data-state` is then
 * the only thing that changes when the panel toggles, so that is what we watch.
 */
function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  const content = React.useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const node = content.current;
    if (!node) return;

    const apply = (animate: boolean) => {
      const open = node.dataset.state === "open";

      /*
       * `forceMount` keeps collapsed content in the document, so it is clipped
       * rather than absent — and something clipped is still read aloud and still
       * in the tab order, which would make the trigger's `aria-expanded="false"`
       * a lie. `inert` is what actually closes it, and it flips immediately on
       * toggle rather than when the tween lands: the panel is on its way out
       * from the moment you ask for it to be.
       */
      node.inert = !open;

      const height = open ? "auto" : 0;
      if (!animate || !window.matchMedia(MOTION_OK).matches) {
        gsap.set(node, { height });
        return;
      }

      gsap.to(node, {
        height,
        duration: 0.45,
        ease: EASE,
        overwrite: true,
        // A tween to `auto` lands on the measured pixel value and leaves it
        // inline, which would pin the panel at whatever height it happened to
        // be when it opened — through a font swap, a resize, a re-wrap.
        onComplete: open ? () => gsap.set(node, { height: "auto" }) : undefined,
      });
    };

    apply(false);

    const observer = new MutationObserver(() => apply(true));
    observer.observe(node, { attributeFilter: ["data-state"] });
    return () => observer.disconnect();
  });

  return (
    <AccordionPrimitive.Content
      forceMount
      ref={content}
      data-slot="accordion-content"
      className="overflow-hidden"
      {...props}
    >
      <div className={cn("pt-6 pb-2", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
