import SimpleBar from "simplebar-react";
import { Input } from "@/shared/components/ui/input";
import { RefreshButton } from "@/shared/components/RefreshButton.js";
import { ChatsList } from "@/features/chat/components/ChatsList.js";
import { SquarePen } from "lucide-react";
import { CreateChatModal } from "@/features/chat/components/CreateChatModal/";
import { useState } from "react";

const SectionHeading = ({
  children,
  action,
}: {
  children: React.ReactNode;
  action: React.ReactNode;
}) => (
  <div className="flex items-center justify-between px-2 pb-2.5">
    <h3 className="font-display text-sm tracking-widest text-muted-foreground">
      {children}
    </h3>
    {action}
  </div>
);

const ChatsView = () => {
  const [isCreateChatModalOpen, setIsCreateChatModalOpen] = useState(false);
  const openCreateChatModal = () => setIsCreateChatModalOpen(true);
  const closeCreateChatModal = () => setIsCreateChatModalOpen(false);

  return (
    <div className="panel relative flex h-full w-full flex-col overflow-hidden">
      <SimpleBar className="h-full">
        <div className="flex flex-col px-3.5 pt-[18px] pb-4">
          {/* Header */}
          <header className="flex items-center justify-between px-2 pb-3.5">
            <h2 className="font-display text-[26px] tracking-wider">Chats</h2>

            <button
              type="button"
              aria-label="New message"
              onClick={openCreateChatModal}
              className="flex size-10 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <SquarePen />
            </button>
          </header>

          <Input
            placeholder="Search chats"
            aria-label="Search chats"
            className="mx-2 mb-[18px] h-11 w-auto rounded-xl border-input bg-field px-4 text-[15px] focus-visible:border-primary-light focus-visible:ring-[3px] focus-visible:ring-primary/30"
          />

          {/* Public */}
          <section className="mb-3.5">
            <SectionHeading>Public</SectionHeading>
            <ChatsList />
          </section>

          {/* Conversations */}
          <section>
            <SectionHeading action={<RefreshButton />}>
              Conversations
            </SectionHeading>
            <ChatsList />
          </section>
        </div>
      </SimpleBar>
      <CreateChatModal
        open={isCreateChatModalOpen}
        closeModal={closeCreateChatModal}
      />
    </div>
  );
};

export { ChatsView };
