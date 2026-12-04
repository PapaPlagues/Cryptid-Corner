import { Link, useLocation } from "react-router";
import type { Chat } from "@/shared/types/chat.types.js";

type ChatsListProps = {
  chats: Chat[];
  isLoading: boolean;
  emptyMessage?: string;
};

const ChatsList = ({
  chats,
  isLoading,
  emptyMessage = "No conversations yet.",
}: ChatsListProps) => {
  const { pathname } = useLocation();

  if (isLoading) {
    return (
      <p className="px-3 py-4 text-sm text-muted-foreground">
        Loading chats...
      </p>
    );
  }

  if (chats.length === 0) {
    return (
      <p className="px-3 py-4 text-sm text-muted-foreground">{emptyMessage}</p>
    );
  }

  return (
    <ul className="flex flex-col gap-1">
      {chats.map((chat) => {
        const isSelected = pathname === `/chat/${chat.id}`;
        const name = chat.name || "Conversation";

        return (
          <li key={chat.id}>
            <Link
              to={`/chat/${chat.id}`}
              aria-current={isSelected ? "page" : undefined}
              className={`flex items-center gap-3 rounded-[14px] border p-3 transition-colors ${
                isSelected
                  ? "border-sight-line bg-sight"
                  : "border-transparent hover:bg-secondary/60"
              }`}
            >
              <div className="avatar-ring flex size-12 shrink-0 items-center justify-center overflow-hidden">
                {chat.avatar ? (
                  <img src={chat.avatar} alt="" className="size-full object-cover" />
                ) : (
                  <span className="font-display text-lg">
                    {name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-bold">{name}</span>
                  {chat.latestMessage && (
                    <time className="shrink-0 text-[13px] text-muted-foreground">
                      {new Date(chat.latestMessage.sendTime).toLocaleTimeString(
                        [],
                        { hour: "numeric", minute: "2-digit" },
                      )}
                    </time>
                  )}
                </div>
                <p className="mt-0.5 truncate text-sm text-muted-foreground">
                  {chat.latestMessage?.content || "No messages yet"}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export { ChatsList };
