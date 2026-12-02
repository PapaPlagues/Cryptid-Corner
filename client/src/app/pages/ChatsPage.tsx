import { Chats } from "@/features/chat/components/Chats";
import { EmptyChatNotice } from "@/features/chat/components/EmptyChatNotice.js";

const ChatsPage = () => {
  return (
    <div className="flex h-full gap-4 py-3">
      <main className="h-full w-full min-w-0 md:w-[360px] md:shrink-0">
        <Chats />
      </main>

      {/* Chat placeholder */}
      <aside className="feed-frame hidden min-w-0 flex-1 items-center justify-center md:flex">
        <EmptyChatNotice />
      </aside>
    </div>
  );
};

export { ChatsPage };
