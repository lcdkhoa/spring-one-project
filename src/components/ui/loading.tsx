import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "default" | "lg" | "icon";
  text?: string;
  showText?: boolean;
}

export function Loading({
  className,
  size = "default",
  text = "Loading...",
  showText = false,
  ...props
}: LoadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center space-y-2",
        className
      )}
      {...props}
    >
      <Loader2
        className={cn("animate-spin text-primary", {
          "h-4 w-4": size === "sm",
          "h-8 w-8": size === "default",
          "h-12 w-12": size === "lg",
          "h-10 w-10": size === "icon",
        })}
      />
      {showText && (
        <p className="text-sm font-medium text-muted-foreground animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
}
