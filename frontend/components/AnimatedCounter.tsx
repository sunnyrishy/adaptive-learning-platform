"use client";

import { useEffect, useState } from "react";
import { animate, useMotionValue, useMotionValueEvent } from "framer-motion";

export default function AnimatedCounter({
  value,
  decimals = 1,
  className,
}: {
  value: number;
  decimals?: number;
  className?: string;
}) {
  const motionValue = useMotionValue(value);
  const [display, setDisplay] = useState(value);

  // driven through React state (not a ref mutation) so the number on screen
  // can never drift from the real value, even if the animation frame is skipped
  useMotionValueEvent(motionValue, "change", (latest) => {
    setDisplay(latest);
  });

  useEffect(() => {
    const controls = animate(motionValue, value, { duration: 0.8, ease: "easeOut" });
    // safety net: guarantees the real value lands even if the animation frame
    // never gets serviced (e.g. a throttled/backgrounded tab)
    const settle = setTimeout(() => setDisplay(value), 900);
    return () => {
      controls.stop();
      clearTimeout(settle);
    };
  }, [value, motionValue]);

  return <span className={className}>{display.toFixed(decimals)}</span>;
}
