import { Posts } from "@/features/posts/components/Posts.js";
import { RotateCw } from "lucide-react";
import { RefreshButton } from "@/shared/components/RefreshButton.js";

const UserPosts = ({
  posts,
  hasNextPage,
  isLoadingInit,
  isLoadingNextPage,
  isLoadingLike,
  toggleLike,
  refetchPosts,
  loadMore,
}) => {
  return (
    <section>
      <div className="flex items-center justify-between py-3">
        <div>
          <p>Posts</p>
        </div>

        <RefreshButton onClick={refetchPosts} disabled={isLoadingInit} />
      </div>

      <div>
        <Posts
          posts={posts}
          isLoadingInit={isLoadingInit}
          isLoadingNextPage={isLoadingNextPage}
          hasNextPage={hasNextPage}
          refetchPosts={refetchPosts}
          loadMore={loadMore}
          isLoadingLike={isLoadingLike}
          toggleLike={toggleLike}
        />
      </div>
    </section>
  );
};

export { UserPosts };
