import {
  Hammer,
  GraduationCap,
  Box,
  Microscope,
  Bot,
  CircuitBoard,
  Cpu,
} from "lucide-react";

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  diy: Hammer,
  "hoc-cu": GraduationCap,
  "in-3d": Box,
  "mo-hinh-stem": Microscope,
  robot: Bot,
  "stem-kits": CircuitBoard,
};

export function getCategoryIcon(code: string, className = "h-8 w-8") {
  const Icon = ICON_MAP[code] ?? Cpu;
  return <Icon className={className} />;
}
