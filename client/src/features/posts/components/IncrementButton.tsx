import { Button } from "@/shared/components/ui/button.js";
import type React from "react";

type IncrementButtonProps = {
  onClick: () => void;
  count: number;
  icon: React.ElementType;
  isActive?: boolean;
  activeClassName?: string;
  activeButtonClassName?: string;
  disabled?: boolean;
};

const IncrementButton = ({
  onClick,
  count,
  icon: Icon,
  isActive = false,
  activeClassName = "text-primary-light",
  activeButtonClassName = "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary",
  disabled = false,
}: IncrementButtonProps) => {
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={isActive}
      className={`gap-2 rounded-full px-3 text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground ${
        isActive ? activeButtonClassName : ""
      }`}
      onClick={onClick}
      disabled={disabled}
    >
      <Icon
        className={`h-4 w-4 transition-colors ${isActive ? activeClassName : ""}`}
        fill={isActive ? "currentColor" : "none"}
      />
      <span className="tabular-nums">{count}</span>
    </Button>
  );
};

export { IncrementButton };
