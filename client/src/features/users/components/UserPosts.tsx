import { Posts } from "@/features/posts/components/Posts.js";
import type { Post } from "@/shared/types/post.types.js";
import { RefreshButton } from "@/shared/components/RefreshButton.js";

type UserPostsProps = {
  posts: Post[];
  isLoadingInit: boolean;
  isLoadingNextPage: boolean;
  isDeletingPost: boolean;
  isLoadingLike: boolean;
  toggleLike: (postId: string, hasLiked: boolean) => void;
  deletePost: (postId: string) => Promise<void>;
  refetchPosts: () => Promise<void>;
};

const UserPosts = ({
  posts,
  isLoadingInit,
  isLoadingNextPage,
  isDeletingPost,
  isLoadingLike,
  toggleLike,
  deletePost,
  refetchPosts,
}: UserPostsProps) => {
  return (
    <section>
      <div className="flex items-center justify-between py-3">
        <div>
          <p>Posts</p>
        </div>

        <RefreshButton onClick={refetchPosts} isDisabled={isLoadingInit} />
      </div>

      <div>
        <Posts
          posts={posts}
          isLoadingInit={isLoadingInit}
          isLoadingNextPage={isLoadingNextPage}
          isDeletingPost={isDeletingPost}
          isLoadingLike={isLoadingLike}
          deletePost={deletePost}
          toggleLike={toggleLike}
        />
      </div>
    </section>
  );
};

export { UserPosts };
