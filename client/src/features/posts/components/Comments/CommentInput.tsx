import { Input } from "@/shared/components/ui/input.js";
import { useContext, useState } from "react";
import { SendHorizontal } from "lucide-react";
import type { FormEvent } from "react";
import { ToastContext } from "@/shared/providers/ToastContext.js";

type CommentInputProps = {
  onSubmit: (content: string) => Promise<void>;
  isSubmitting?: boolean;
};

const CommentInput = ({
  onSubmit,
  isSubmitting = false,
}: CommentInputProps) => {
  const [content, setContent] = useState("");
  const { toastTemp } = useContext(ToastContext);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const commentContent = content.trim();
    if (!commentContent || isSubmitting) return;

    try {
      await onSubmit(commentContent);
      setContent("");
    } catch (error) {
      void toastTemp(
        error instanceof Error ? error.message : "Unable to send comment.",
        true,
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-3 bg-card/35 px-4 pt-2 pb-4 sm:px-5"
    >
      <Input
        placeholder="Add to the discussion..."
        maxLength={280}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={isSubmitting}
        className="h-11 rounded-xl border-border bg-field px-4 shadow-none placeholder:text-muted-foreground/80"
      />

      <button
        type="submit"
        disabled={isSubmitting}
        aria-label="Send comment"
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
      >
        <SendHorizontal className="h-4 w-4" />
      </button>
    </form>
  );
};

export { CommentInput };
