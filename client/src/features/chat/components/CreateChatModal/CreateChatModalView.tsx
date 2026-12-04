import { Modal } from "@/shared/components/Modal.js";
import { useState } from "react";
import type { User } from "@/shared/types/user.types.js";

type CreateChatModalViewProps = {
  open: boolean;
  closeModal: () => void;
  users: User[];
  isLoadingUsers: boolean;
  isCreatingChat: boolean;
  onCreateChat: (name: string, userIds: string[]) => Promise<void>;
};

const CreateChatModalView = ({
  open,
  closeModal,
  users,
  isLoadingUsers,
  isCreatingChat,
  onCreateChat,
}: CreateChatModalViewProps) => {
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");

  const filteredUsers = users.filter((user) =>
    user.username.toLowerCase().includes(search.toLowerCase()),
  );

  const toggleUser = (id: string) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((userId) => userId !== id));
    } else if (selected.length < 4) {
      setSelected([...selected, id]);
    }
    setError("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (selected.length === 0) {
      setError("Choose at least one community member.");
      return;
    }

    try {
      await onCreateChat(name, selected);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start chat.");
    }
  };

  return (
    <Modal open={open} closeModal={closeModal} title="Start a conversation">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          className="field"
          placeholder="Find community members"
          aria-label="Find community members"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* User list */}
        <div className="flex max-h-48 flex-col gap-1 overflow-y-auto">
          {isLoadingUsers && (
            <p className="text-muted-foreground">Loading...</p>
          )}
          {!isLoadingUsers && filteredUsers.length === 0 && (
            <p className="px-2 py-3 text-sm text-muted-foreground">
              No community members match that search.
            </p>
          )}
          {filteredUsers.map((user) => (
            <button
              type="button"
              key={user.id}
              aria-pressed={selected.includes(user.id)}
              onClick={() => toggleUser(user.id)}
              className={`rounded-lg border p-3 text-left ${
                selected.includes(user.id)
                  ? "border-sight-line bg-sight"
                  : "border-transparent hover:bg-secondary"
              }`}
            >
              {user.username}
            </button>
          ))}
        </div>

        {error && <p className="text-sm text-primary-light">{error}</p>}

        <input
          className="field"
          placeholder="Chat name (optional)"
          aria-label="Conversation name"
          maxLength={32}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="flex gap-3">
          <button
            type="button"
            onClick={closeModal}
            className="h-12 flex-1 rounded-xl border border-border bg-card hover:bg-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isCreatingChat}
            className="btn-glow h-12 flex-1 rounded-xl disabled:opacity-60"
          >
            {isCreatingChat ? "Starting..." : "Start chat"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export { CreateChatModalView };
