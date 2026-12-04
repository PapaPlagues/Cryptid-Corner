import { Posts } from "@/features/posts/components/Posts.js";
import type { Post } from "@/shared/types/post.types.js";
import { CreatePost } from "@/features/posts/components/CreatePost.js";
import { Scrollable } from "@/shared/components/Scrollable.js";
import { RefreshButton } from "@/shared/components/RefreshButton.js";

type FeedType = "all" | "following";

type PostFeedProps = {
  posts: Post[];
  isLoadingInit: boolean;
  isLoadingNextPage: boolean;
  isDeletingPost: boolean;
  isLoadingLike: boolean;
  hasNextPage: boolean;
  deletePost: (postId: string) => Promise<void>;
  toggleLike: (postId: string, hasLiked: boolean) => void;
  refetchPosts: () => Promise<void>;
  loadMore: () => Promise<void>;
  feedType: FeedType;
  setFeedType: (feedType: FeedType) => void;
};

const PostFeedView = ({
  posts,
  isLoadingInit,
  isLoadingNextPage,
  isDeletingPost,
  isLoadingLike,
  hasNextPage,
  deletePost,
  toggleLike,
  refetchPosts,
  loadMore,
  feedType,
  setFeedType,
}: PostFeedProps) => {
  const handleFeedChange = (type: FeedType) => {
    setFeedType(type);
    refetchPosts();
  };

  return (
    <Scrollable
      className="frame-scrollbar flex flex-1 flex-col"
      hasMore={hasNextPage}
      isLoadingMore={isLoadingNextPage}
      onReachBottom={loadMore}
    >
      <header className="mb-4 flex h-12 items-center justify-center rounded-xl border border-primary/50 bg-panel/90">
        <h1 className="font-display text-2xl text-primary-light">
          <span className="text-foreground">CRYPTID</span> CORNER
        </h1>
      </header>

      <section className="flex flex-col gap-4 border-b pb-4">
        {/* Feed heading */}
        <header className="flex items-center justify-between">
          <div className="grid w-full grid-cols-2 gap-2">
            <button
              className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                feedType === "following"
                  ? "btn-glow"
                  : "bg-secondary text-text-secondary hover:bg-secondary/80 hover:text-foreground"
              }`}
              onClick={() => handleFeedChange("following")}
              disabled={isLoadingInit}
            >
              Following
            </button>
            <button
              className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                feedType === "all"
                  ? "btn-glow"
                  : "bg-secondary text-text-secondary hover:bg-secondary/80 hover:text-foreground"
              }`}
              onClick={() => handleFeedChange("all")}
              disabled={isLoadingInit}
            >
              All posts
            </button>
          </div>

          <RefreshButton onClick={refetchPosts} isDisabled={isLoadingInit} />
        </header>

        {/* Create post */}
        <CreatePost />
      </section>

      {/* Posts */}
      <section className="mt-5">
        <Posts
          posts={posts}
          isLoadingInit={isLoadingInit}
          isLoadingNextPage={isLoadingNextPage}
          isDeletingPost={isDeletingPost}
          isLoadingLike={isLoadingLike}
          deletePost={deletePost}
          toggleLike={toggleLike}
        />
      </section>
    </Scrollable>
  );
};

export { PostFeedView };
