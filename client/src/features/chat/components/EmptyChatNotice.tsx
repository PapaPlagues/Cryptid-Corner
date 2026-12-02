import { MessageSquarePlus } from "lucide-react";

const EmptyChatNotice = () => {
  return (
    <section className="flex max-w-md flex-col items-center gap-6 px-4 text-center">
      <h2 className="font-display text-3xl tracking-wider">Your Messages</h2>

      <p className="text-lg leading-relaxed text-text-body">
        <strong className="font-semibold text-foreground">Select</strong> a
        conversation or{" "}
        <strong className="font-semibold text-foreground">
          start a new one
        </strong>{" "}
        to begin sending messages.
      </p>

      <button
        type="button"
        className="btn-glow font-display inline-flex h-12 items-center gap-2 rounded-xl px-6 text-base"
      >
        <MessageSquarePlus className="size-5" />
        New message
      </button>
    </section>
  );
};

export { EmptyChatNotice };
