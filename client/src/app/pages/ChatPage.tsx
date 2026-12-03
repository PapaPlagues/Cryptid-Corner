import { Chats } from "@/features/chat/components/Chats/";
import { Chat } from "@/features/chat/components/Chat/";

const ChatPage = () => {
  return (
    <div className="flex h-full min-h-0 w-full gap-4">
      <main className="h-full min-h-0 w-full md:w-[360px] md:shrink-0">
        <Chats />
      </main>
      <aside className="feed-frame min-h-0 min-w-0 flex-1">
        <Chat />
      </aside>
    </div>
  );
};

export { ChatPage };
