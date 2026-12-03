import type { Post as PostType } from "@/shared/types/post.types.js";
import { Post } from "@/features/posts/components/Post.js";
import { PostSkeleton } from "@/features/posts/components/PostSkeleton.js";

type PostsProps = {
  posts: PostType[];
  isLoadingInit: boolean;
  isLoadingNextPage: boolean;
  isDeletingPost: boolean;
  isLoadingLike: boolean;
  deletePost: (postId: string) => Promise<void>;
  toggleLike: (postId: string, hasLiked: boolean) => void;
};

const Posts = ({
  posts,
  isLoadingInit,
  isLoadingNextPage,
  isDeletingPost,
  isLoadingLike,
  deletePost,
  toggleLike,
}: PostsProps) => {
  if (isLoadingInit && posts.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }, (_, index) => (
          <PostSkeleton key={`initial-post-${index}`} />
        ))}
      </div>
    );
  }

  if (!isLoadingInit && posts.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        No posts yet.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {posts.map((post) => (
        <Post
          post={post}
          key={post.id}
          isLoadingInit={isLoadingInit}
          isLoadingLike={isLoadingLike}
          isDeletingPost={isDeletingPost}
          toggleLike={toggleLike}
          deletePost={deletePost}
        />
      ))}
      {isLoadingNextPage &&
        Array.from({ length: 3 }, (_, index) => (
          <PostSkeleton key={`next-page-${index}`} />
        ))}
    </div>
  );
};

export { Posts };
