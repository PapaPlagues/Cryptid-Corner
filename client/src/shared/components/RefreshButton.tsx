import { RotateCw } from "lucide-react";

type RefreshButtonProps = {
  className?: string;
  onClick: () => void | Promise<void>;
  isDisabled?: boolean;
};

const RefreshButton = ({
  className = "rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
  onClick,
  isDisabled = false,
}: RefreshButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isDisabled}
      className={`${className}`}
      aria-label="Refresh feed"
    >
      <RotateCw size={20} />
    </button>
  );
};

export { RefreshButton };
