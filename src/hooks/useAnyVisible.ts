import { useEffect, useState, type RefObject } from "react";

/** True while at least one of the elements is on screen. The list of refs is read once, at the first render. */
export function useAnyVisible(refs: RefObject<Element | null>[]): boolean {
  const [watched] = useState(refs);
  // Starts at true: the header button must not flash on arrival, the home button is right there.
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const seen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) seen.add(target);
        else seen.delete(target);
      }
      setVisible(seen.size > 0);
    });
    for (const { current } of watched) if (current) observer.observe(current);
    return () => observer.disconnect();
  }, [watched]);

  return visible;
}
