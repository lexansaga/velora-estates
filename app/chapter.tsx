"use client";
import { useEffect } from "react";
import { useAnimate, useInView, useReducedMotion } from "framer-motion";

// Only animate the heading after intersection. SSR and offscreen content stay visible.
export function Chapter({
  children,
  ...props
}: React.ComponentPropsWithoutRef<"section">) {
  const [scope, animate] = useAnimate();
  const visible = useInView(scope, { once: true, amount: 0.15 });
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!visible || reduced) return;
    const heading = scope.current.querySelector("h2");
    if (!heading) return;
    const animation = animate(
      heading,
      { y: [10, 0] },
      { duration: 0.32, ease: "easeOut" },
    );
    return () => animation.complete();
  }, [visible, reduced, animate, scope]);
  return (
    <section {...props} ref={scope}>
      {children}
    </section>
  );
}
