import type { Category } from "./types";

export interface StepConfig {
  id: string;
  title: string;
  icon: string; // lucide-react component name
  categories: Category[];
}

export const STEPS: StepConfig[] = [
  {
    id: "cameras",
    title: "Choose your cameras",
    icon: "/assets/icons/step-cameras.svg",
    categories: ["cameras"],
  },
  {
    id: "plan",
    title: "Choose your plan",
    icon: "/assets/icons/step-plan.svg",
    categories: ["plan"],
  },
  {
    id: "sensors",
    title: "Choose your sensors",
    icon: "/assets/icons/step-sensors.svg",
    categories: ["sensors"],
  },
  {
    id: "protection",
    title: "Add extra protection",
    icon: "/assets/icons/step-protection.svg",
    categories: ["accessories"],
  },
];
