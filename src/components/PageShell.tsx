"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useExperience } from "./ExperienceProvider";

export function PageShell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const { bundle } = useExperience();
  const reduced =
    prefersReduced || bundle.content.website.animationLevel === "reduced";

  return (
    <motion.main
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0.12 : 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={`relative flex-1 pt-20 pb-32 px-4 sm:px-8 ${className}`}
    >
      {children}
    </motion.main>
  );
}
