import type { Ref } from "react";
import { markPointer } from "../lib/pointer";

interface ButtonProps {
  children: string;
  href?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  tone?: "main" | "accent";
  /** Faded out and out of reach of the keyboard, but keeps its place. */
  hidden?: boolean;
  ref?: Ref<HTMLElement>;
}

export function Button({ children, href, type = "button", disabled, tone = "main", hidden, ref }: ButtonProps) {
  const shared = {
    className: ["btn", tone === "accent" && "accent", hidden && "away"].filter(Boolean).join(" "),
    "data-t": children, // the second colour carries its own copy of the text
    onPointerEnter: markPointer,
    onPointerLeave: markPointer,
    ...(hidden && { "aria-hidden": true, tabIndex: -1 }),
  };

  return href ? (
    <a {...shared} href={href} ref={ref as Ref<HTMLAnchorElement>}>
      {children}
    </a>
  ) : (
    <button {...shared} type={type} disabled={disabled} ref={ref as Ref<HTMLButtonElement>}>
      {children}
    </button>
  );
}
