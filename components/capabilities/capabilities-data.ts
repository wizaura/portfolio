export type CapabilityIcon = "frontend" | "backend" | "data" | "cloud";

export interface Capability {
  id: string;
  title: string;
  /** One line, shown when the capability is active. */
  description: string;
  /** Plain list of technologies. */
  tech: string[];
  /** Line icon etched on the glass shard. */
  icon: CapabilityIcon;
}

// Edit the capability cards and technology lists here.
export const capabilities: Capability[] = [
  {
    id: "frontend",
    title: "Frontend",
    description: "Interfaces that feel fast, considered and alive.",
    tech: ["React", "Next.js", "TypeScript", "Tailwind CSS", "HTML & CSS"],
    icon: "frontend",
  },
  {
    id: "backend",
    title: "Backend",
    description: "Reliable services and APIs that hold up under real use.",
    tech: ["Node.js", "Express.js", "NestJS", "Laravel", "gRPC"],
    icon: "backend",
  },
  {
    id: "data",
    title: "Data",
    description: "Schemas and stores shaped around how the product works.",
    tech: ["PostgreSQL", "MongoDB", "MySQL", "Firebase"],
    icon: "data",
  },
  {
    id: "cloud",
    title: "Cloud & Architecture",
    description: "Systems that ship and scale: containerised, deployed, decoupled.",
    tech: ["Docker", "Kubernetes", "AWS", "Vercel", "Microservices", "RabbitMQ"],
    icon: "cloud",
  },
];
