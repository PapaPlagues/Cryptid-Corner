import { MessageCircle } from "lucide-react";
import { Link } from "react-router";
import type { User } from "@/shared/types/user.types.js";
import { useAuthStore } from "@/features/auth/stores/auth.store.js";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/shared/components/ui/avatar.js";
import { Button } from "@/shared/components/ui/button.js";
import { Card } from "@/shared/components/ui/card.js";
import { FollowButton } from "@/features/users/components/FollowButton.js";

type UserInfoProps = {
  user: User;
  handleFollowUser: (userId: string) => Promise<void>;
  handleUnfollowUser: (userId: string) => Promise<void>;
  isLoadingFollow: boolean;
};

type UserStatBlockProps = {
  count: number;
  label: string;
};

const UserStatBlock = ({ count, label }: UserStatBlockProps) => {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="font-heading text-2xl text-foreground">{count}</span>
      <span className="text-xs text-text-secondary">{label}</span>
    </div>
  );
};

const UserInfo = ({
  user,
  handleFollowUser,
  handleUnfollowUser,
  isLoadingFollow,
}: UserInfoProps) => {
  const currentUser = useAuthStore((state) => state.user);
  const isOwnProfile = currentUser?.id === user.id;
  const canSendMessage = currentUser && currentUser.id !== user.id;
  const messageButtonClassName =
    "w-full border border-primary/50 bg-primary text-primary-foreground shadow-[0_0_16px_rgb(198_40_53_/_0.22)] transition-all hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-[0_0_20px_rgb(198_40_53_/_0.35)]";

  return (
    <header className="flex flex-col gap-4">
      {/* Username */}
      <div className="rounded-lg bg-transparent px-2 py-1 shadow-none">
        <h2 className="text-center font-heading text-xl text-foreground md:text-2xl">
          {user.username}
        </h2>
      </div>

      {/* Avatar, stats, and actions */}
      <div className="grid grid-cols-6 gap-3 md:grid-cols-8">
        {/* Avatar */}
        <div className="col-span-3 flex items-center justify-center p-2 md:col-span-2 md:row-span-3 md:p-4">
          <Avatar className="size-24 shadow-md">
            <AvatarImage src={user.avatar ?? undefined} alt={user.username} />
            <AvatarFallback className="bg-card font-heading text-3xl text-text-secondary">
              {user.username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Mobile actions */}
        {!isOwnProfile && (
          <div className="col-span-3 flex flex-col items-center justify-center gap-2 md:hidden">
            <FollowButton
              userId={user.id}
              isFollowing={user.isFollowing}
              handleFollowUser={() => handleFollowUser(user.id)}
              handleUnfollowUser={() => handleUnfollowUser(user.id)}
              isLoadingFollow={isLoadingFollow}
            />
            {canSendMessage && (
              <Button
                className={messageButtonClassName}
                render={<Link to="/chat" />}
              >
                <MessageCircle aria-hidden="true" />
                Message
              </Button>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="col-span-2 row-start-2 flex min-h-16 items-center justify-center px-1 py-3 md:row-start-auto md:row-span-2">
          <UserStatBlock count={user.followersCount} label="Followers" />
        </div>

        <div className="col-span-2 row-start-2 flex min-h-16 items-center justify-center px-1 py-3 md:row-start-auto md:row-span-2">
          <UserStatBlock count={user.followingCount} label="Following" />
        </div>

        <div className="col-span-2 row-start-2 flex min-h-16 items-center justify-center px-1 py-3 md:row-start-auto md:row-span-2">
          <UserStatBlock count={user.postCount} label="Posts" />
        </div>

        {/* Desktop actions */}
        <div className="col-span-3 hidden items-center justify-center p-2 md:flex">
          <FollowButton
            userId={user.id}
            isFollowing={user.isFollowing}
            handleFollowUser={() => handleFollowUser(user.id)}
            handleUnfollowUser={() => handleUnfollowUser(user.id)}
            isLoadingFollow={isLoadingFollow}
          />
        </div>

        {canSendMessage && (
          <div className="col-span-3 hidden items-center justify-center p-2 md:flex">
            <Button
              className={`${messageButtonClassName} max-w-40`}
              render={<Link to="/chat" />}
            >
              <MessageCircle aria-hidden="true" />
              Send message
            </Button>
          </div>
        )}
      </div>

      {/* Bio */}
      <Card className="rounded-lg border-0 bg-secondary/60 p-4 shadow-none">
        <h3 className="mb-2 font-heading text-lg text-foreground">About</h3>
        <p className="text-sm leading-6 text-text-secondary">
          {user.bio ||
            "This community member hasn't added a bio yet."}
        </p>
      </Card>
    </header>
  );
};

export { UserInfo };
