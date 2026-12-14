/*
 * Glass colours for the card slabs (ProjectsScene and ContactScene).
 *
 * "blue" is the original brand glass. "green" matches the hero and About
 * shards: like real float glass, the faces stay almost clear and sea green
 * gathers where the glass is thickest. It mostly changes the attenuation
 * (the colour light picks up travelling through the glass), and pulls the
 * blue backdrop the glass refracts toward a neutral grey-green.
 */
export type GlassTint = "blue" | "green";

export const SLAB_TINTS: Record<
  GlassTint,
  {
    /** Base colour of each glass variant (default, thick, thin). */
    base: [string, string, string];
    attenuation: string;
    /** Multiplies every attenuation distance: lower = stronger tint. */
    attenuationScale: number;
    edge: string;
    /** Multiplied into the refracted backdrop; white leaves it unchanged. */
    backdrop: string;
  }
> = {
  blue: {
    base: ["#f4faff", "#e8f5ff", "#ffffff"],
    attenuation: "#69C8FF",
    attenuationScale: 1,
    edge: "#E0F4FF",
    backdrop: "#ffffff",
  },
  green: {
    base: ["#f3fbf7", "#e9f7f0", "#fbfffd"],
    attenuation: "#8fdcb8",
    attenuationScale: 1.1,
    edge: "#c9f5e2",
    backdrop: "#b4d2c4",
  },
};
