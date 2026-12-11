"use client";

import { useEffect, useState } from "react";

interface ScrollEdges {
  // Some content is scrolled out of view above
  above: boolean;
  // Some content is still out of view below
  below: boolean;
}

// Tells whether a scroll area hides content above or below, so the edges next to it can show a line.
// The observer also fires once on start, and again when the area or its content changes size
export const useScrollEdges = () => {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [edges, setEdges] = useState<ScrollEdges>({ above: false, below: false });

  useEffect(() => {
    if (!node) return;

    const update = () => {
      const above = node.scrollTop > 0;
      // A pixel of slack: zoomed pages give fractional sizes
      const below = node.scrollTop + node.clientHeight < node.scrollHeight - 1;
      setEdges((prev) => (prev.above === above && prev.below === below ? prev : { above, below }));
    };

    const observer = new ResizeObserver(update);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    node.addEventListener("scroll", update, { passive: true });

    return () => {
      observer.disconnect();
      node.removeEventListener("scroll", update);
    };
  }, [node]);

  return [setNode, edges] as const;
};
