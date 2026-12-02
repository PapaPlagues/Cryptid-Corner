import { PostFeed } from "@/features/posts/components/PostFeed/";
import { UsersAside } from "@/features/users/components/UsersAside";

const HomePage = () => {
  return (
    <div className="relative flex min-h-0 min-w-0 w-full flex-1 justify-center">
      <section className="feed-frame flex min-h-0 w-full max-w-[36rem] flex-col">
        <PostFeed />
      </section>

      <aside className="panel absolute left-[calc(50%+19.5rem)] top-0 hidden h-fit w-64 px-5 py-5 xl:flex">
        <UsersAside />
      </aside>
    </div>
  );
};

export { HomePage };
