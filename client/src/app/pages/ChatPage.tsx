import { Chats } from "@/features/chat/components/Chats/";
import { Chat } from "@/features/chat/components/Chat/";

const ChatPage = () => {
  return (
    <div className="flex h-full min-h-0 w-full gap-4">
      <main className="hidden h-full min-h-0 w-full md:block md:w-[300px] md:shrink-0 lg:w-[360px]">
        <Chats />
      </main>
      <aside className="feed-frame min-h-0 min-w-0 flex-1">
        <Chat />
      </aside>
    </div>
  );
};

export { ChatPage };
