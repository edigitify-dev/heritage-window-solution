import CinematicExperience from "@/components/cinematic/CinematicExperience";

// The static hero was replaced by the pinned, scroll-driven cinematic experience.
// The previous implementation is preserved in BlindsScene.tsx (still used nowhere else).
export default function Hero() {
  return <CinematicExperience />;
}
