import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, Image, X } from "lucide-react";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/shared/components/ui/avatar.js";
import { Button } from "@/shared/components/ui/button.js";
import { Input } from "@/shared/components/ui/input.js";
import { Textarea } from "@/shared/components/ui/textarea.js";
import type { Chat, Message } from "@/shared/types/chat.types.js";

type ChatViewProps = {
  chat: Chat | null;
  messages: Message[];
  isLoading: boolean;
  isConnected: boolean;
  currentUserId?: string;
  onSendMessage: (content: string, media?: File) => Promise<void>;
};

const getDateLabel = (date: Date) => {
  if (date.toDateString() === new Date().toDateString()) return "Today";

  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

const formatMessageTime = (sendTime: string) =>
  new Date(sendTime).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

const ChatView = ({
  chat,
  messages,
  isLoading,
  isConnected,
  currentUserId,
  onSendMessage,
}: ChatViewProps) => {
  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState<{
    file: File;
    previewUrl: string;
  } | null>(null);
  const [sendError, setSendError] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (!selectedImage) return;
    return () => URL.revokeObjectURL(selectedImage.previewUrl);
  }, [selectedImage]);

  const handleImageChange = (file?: File) => {
    if (!file) return;

    if (file.size > 250 * 1024) {
      setSendError("Images must be 250 KB or less.");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
    ];
    if (!allowedTypes.includes(file.type)) {
      setSendError("Choose a JPEG, PNG, GIF, or WebP image.");
      return;
    }

    setSendError("");
    setSelectedImage({
      file,
      previewUrl: URL.createObjectURL(file),
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = content.trim();
    if ((!message && !selectedImage) || isSending) return;

    setIsSending(true);
    setSendError("");

    try {
      await onSendMessage(message || "Image", selectedImage?.file);
      setContent("");
      setSelectedImage(null);
    } catch (error) {
      setSendError(
        error instanceof Error ? error.message : "Unable to send message.",
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="flex h-full min-h-0 flex-col gap-2 overflow-hidden">
      <header className="flex h-16 shrink-0 items-center gap-3 rounded-xl border border-border bg-panel px-4">
        <Link
          to="/chat"
          aria-label="Back to chats"
          className="flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground md:hidden"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <Avatar size="lg">
          {chat?.avatar && <AvatarImage src={chat.avatar} alt="" />}
          <AvatarFallback>
            {(chat?.name || "C").charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h2 className="truncate font-display text-xl tracking-wide">
            {chat?.name || "Conversation"}
          </h2>
          {chat && (
            <p className="truncate text-sm text-muted-foreground">
              {chat.users
                .filter((user) => user.id !== currentUserId)
                .map((user) => user.username)
                .join(", ")}
            </p>
          )}
        </div>
      </header>

      <SimpleBar className="min-h-0 flex-1 rounded-xl border border-border bg-field">
        <div className="flex min-h-full flex-col gap-2 p-3 sm:p-4">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading messages...</p>
          ) : messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">No messages yet.</p>
          ) : (
            messages.map((message, index) => {
              const date = new Date(message.sendTime);
              const previousDate =
                index > 0 ? new Date(messages[index - 1].sendTime) : null;
              const showDate =
                !previousDate ||
                date.toDateString() !== previousDate.toDateString();
              const isOwnMessage = message.sender.id === currentUserId;

              return (
                <Fragment key={message.id}>
                  {showDate && (
                    <div className="my-2 flex justify-center">
                      <span className="date-pill">{getDateLabel(date)}</span>
                    </div>
                  )}
                  <div
                    className={`flex w-full items-end gap-2 ${
                      isOwnMessage ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isOwnMessage && (
                      <Link
                        to={`/users/${message.sender.id}`}
                        aria-label={`View ${message.sender.username}'s profile`}
                        title={`View ${message.sender.username}'s profile`}
                        className="mb-5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Avatar size="sm">
                          {message.sender.avatar && (
                            <AvatarImage src={message.sender.avatar} alt="" />
                          )}
                          <AvatarFallback>
                            {message.sender.username.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      </Link>
                    )}
                    <div
                      className={`flex max-w-[80%] flex-col ${
                        isOwnMessage ? "items-end" : "items-start"
                      }`}
                    >
                      <article
                        className={`${
                          isOwnMessage ? "bubble-out" : "bubble-in"
                        } text-xs`}
                      >
                        {!isOwnMessage && chat?.type !== "PRIVATE" && (
                          <p className="mb-1 text-xs text-muted-foreground">
                            {message.sender.username}
                          </p>
                        )}
                        <p className="whitespace-pre-wrap break-words">
                          {message.content}
                        </p>
                        {message.media && (
                          <a
                            href={message.media}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 block overflow-hidden rounded-lg"
                          >
                            <img
                              src={message.media}
                              alt="Message attachment"
                              loading="lazy"
                              className="max-h-64 max-w-full object-contain"
                            />
                          </a>
                        )}
                      </article>
                      <time className="mt-1 px-1 text-[9px] text-muted-foreground">
                        {formatMessageTime(message.sendTime)}
                        {isOwnMessage && ` · ${message.sender.username}`}
                      </time>
                    </div>
                  </div>
                </Fragment>
              );
            })
          )}
        </div>
      </SimpleBar>

      {!isConnected && (
        <p className="px-1 text-[11px] text-muted-foreground">
          Connecting to chat...
        </p>
      )}
      {selectedImage && (
        <div className="relative mx-1 w-fit max-w-full">
          <img
            src={selectedImage.previewUrl}
            alt="Selected message image preview"
            className="max-h-40 max-w-full rounded-lg border border-border object-contain"
          />
          <button
            type="button"
            aria-label="Remove selected image"
            onClick={() => setSelectedImage(null)}
            className="absolute right-2 top-2 rounded-full bg-background/90 p-1 text-text-primary hover:bg-background"
          >
            <X size={16} />
          </button>
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 px-1 pb-1"
      >
        <Input
          id="message-media"
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          className="peer sr-only"
          disabled={!isConnected || isSending}
          onChange={(event) => {
            handleImageChange(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <label
          htmlFor="message-media"
          aria-label="Add an image"
          title="Add an image"
          className={`flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:border-primary/50 hover:bg-secondary hover:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 ${
            !isConnected || isSending ? "pointer-events-none opacity-50" : ""
          }`}
        >
          <Image className="size-5" aria-hidden="true" />
        </label>
        <Textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write a message..."
          maxLength={1000}
          rows={1}
          aria-label="Message"
          className="h-9 min-h-9 max-h-24 min-w-0 flex-1 resize-none rounded-lg border-input bg-background px-3 py-2 text-xs placeholder:text-muted-foreground"
        />
        <Button
          type="submit"
          className="btn-glow h-9 rounded-lg px-4 font-display text-xs tracking-wider"
          disabled={
            !isConnected || (!content.trim() && !selectedImage) || isSending
          }
        >
          {isSending ? "Sending" : "Send"}
        </Button>
      </form>
      {sendError && (
        <p role="alert" className="px-2 pb-1 text-xs text-destructive">
          {sendError}
        </p>
      )}
    </section>
  );
};

export { ChatView };
