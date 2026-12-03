import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/shared/components/ui/button.js";
import { Textarea } from "@/shared/components/ui/textarea.js";
import type { Chat, Message } from "@/shared/types/chat.types.js";

type ChatViewProps = {
  chat: Chat | null;
  messages: Message[];
  isLoading: boolean;
  isConnected: boolean;
  onSendMessage: (content: string) => Promise<void>;
};

const ChatView = ({
  chat,
  messages,
  isLoading,
  isConnected,
  onSendMessage,
}: ChatViewProps) => {
  const [content, setContent] = useState("");
  const [sendError, setSendError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = content.trim();
    if (!message || isSending) return;

    setIsSending(true);
    setSendError("");

    try {
      await onSendMessage(message);
      setContent("");
    } catch (error) {
      setSendError(
        error instanceof Error ? error.message : "Unable to send message.",
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="panel flex h-full min-h-0 flex-col overflow-hidden">
      <header className="border-b border-border px-5 py-4">
        <h2 className="font-display text-xl tracking-wide">
          {chat?.name || "Conversation"}
        </h2>
        {chat && (
          <p className="mt-1 text-sm text-muted-foreground">
            {chat.users.map((user) => user.username).join(", ")}
          </p>
        )}
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-5">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">No messages yet.</p>
        ) : (
          messages.map((message) => (
            <article
              key={message.id}
              className="max-w-[80%] rounded-xl border border-border bg-card px-4 py-3"
            >
              <p className="mb-1 text-xs text-muted-foreground">
                {message.sender.username}
              </p>
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            </article>
          ))
        )}
      </div>

      {!isConnected && (
        <p className="px-4 pb-2 text-sm text-muted-foreground">
          Connecting to chat...
        </p>
      )}
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-3 border-t border-border p-4"
      >
        <Textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write a message..."
          maxLength={250}
          rows={1}
          aria-label="Message"
          className="max-h-32 min-h-11 resize-y bg-field"
        />
        <Button
          type="submit"
          size="icon"
          aria-label="Send message"
          disabled={!isConnected || !content.trim() || isSending}
        >
          <Send />
        </Button>
      </form>
      {sendError && (
        <p role="alert" className="px-4 pb-3 text-sm text-destructive">
          {sendError}
        </p>
      )}
    </section>
  );
};

export { ChatView };
