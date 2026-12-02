import { Modal } from "@/shared/components/Modal.js";
import { useState } from "react";
import { profanityMatcher } from "@/shared/services/textCensor.js";

const CreateChatModalView = ({
  open,
  closeModal,
  users = [],
  isLoadingUsers,
  onCreateChat,
}) => {
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [profanityError, setProfanityError] = useState(false);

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

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (selected.length === 0) {
      setError("Pick at least one person.");
      return;
    }
    onCreateChat(name, selected);
  };

  return (
    <Modal open={open} closeModal={closeModal} title="New Conversation">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          className="field"
          placeholder="Search users"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* User list */}
        <div className="flex max-h-48 flex-col gap-1 overflow-y-auto">
          {isLoadingUsers && (
            <p className="text-muted-foreground">Loading...</p>
          )}
          {filteredUsers.map((user) => (
            <button
              type="button"
              key={user.id}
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
            className="btn-glow h-12 flex-1 rounded-xl disabled:opacity-60"
          >
            Start chat
          </button>
        </div>
      </form>
    </Modal>
  );
};

export { CreateChatModalView };
