"use client";

import type { MutableRefObject } from "react";

import ProjectsScene from "@/components/projects/ProjectsScene";

interface ExpertiseSceneProps {
  cardRefs: MutableRefObject<(HTMLElement | null)[]>;
}

/** Uses the same continuous rough glass slab as the project and contact cards. */
export default function ExpertiseScene({ cardRefs }: ExpertiseSceneProps) {
  return <ProjectsScene count={1} cardRefs={cardRefs} animateEntrance />;
}
