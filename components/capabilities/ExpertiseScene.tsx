"use client";

import type { MutableRefObject } from "react";

import ProjectsScene from "@/components/projects/ProjectsScene";
import type { GlassTint } from "@/components/ui/glassTints";

interface ExpertiseSceneProps {
  cardRefs: MutableRefObject<(HTMLElement | null)[]>;
  tint?: GlassTint;
}

/** Uses the same continuous rough glass slab as the project and contact cards. */
export default function ExpertiseScene({ cardRefs, tint }: ExpertiseSceneProps) {
  return <ProjectsScene count={1} cardRefs={cardRefs} animateEntrance tint={tint} />;
}
