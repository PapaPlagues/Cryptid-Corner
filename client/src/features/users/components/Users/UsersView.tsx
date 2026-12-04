import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import { UsersList } from "@/features/users/components/UsersList.js";
import type { User } from "@/shared/types/user.types.js";
import { Input } from "@/shared/components/ui/input.js";
import { RefreshButton } from "@/shared/components/RefreshButton.js";
import { useState } from "react";

type UsersViewProps = {
  users: User[];
  isLoadingUsers: boolean;
  refetchUsers: () => Promise<void>;
};

const UsersView = ({
  users,
  isLoadingUsers,
  refetchUsers,
}: UsersViewProps) => {
  const [filter, setFilter] = useState("");
  const filteredUsers = users
    ? users.filter((user) =>
        user.username.toLowerCase().includes(filter.trim().toLowerCase()),
      )
    : [];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <section className="flex shrink-0 flex-col gap-4 border-b border-border/70 pb-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-heading text-xs font-semibold tracking-widest text-primary uppercase">
              Community directory
            </p>
            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Community
            </h1>
            <p className="text-sm text-text-secondary">
              Meet the curious minds in the community.
            </p>
          </div>
          <RefreshButton
            onClick={refetchUsers}
            isDisabled={isLoadingUsers}
          />
        </div>

        <Input
          placeholder="Search community members"
          className="bg-background/70"
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </section>

      <SimpleBar className="frame-scrollbar flex min-h-0 flex-1 flex-col">
        {isLoadingUsers && users.length === 0 ? (
          <p className="px-3 py-4 text-sm text-muted-foreground">
            Loading users...
          </p>
        ) : filteredUsers.length === 0 ? (
          <p className="px-3 py-4 text-sm text-muted-foreground">
            No community members found.
          </p>
        ) : (
          <UsersList users={filteredUsers} />
        )}
      </SimpleBar>
    </div>
  );
};

export { UsersView };
