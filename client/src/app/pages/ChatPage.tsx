import { Chats } from "@/features/chat/components/Chats/";
import { Chat } from "@/features/chat/components/Chat/";

const ChatPage = () => {
  return (
    <div>
      <aside>
        <Chats />
      </aside>
      <div>
        <main>
          <Chat />
        </main>
      </div>
    </div>
  );
};

export { ChatPage };
