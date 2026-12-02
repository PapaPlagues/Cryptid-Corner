import { Users } from "@/features/users/components/Users";

const UsersPage = () => {
  return (
    <div className="flex min-h-0 min-w-0 w-full flex-1 justify-center">
      <div className="feed-frame flex min-h-0 w-full max-w-[36rem] flex-col">
        <Users />
      </div>
    </div>
  );
};

export { UsersPage };
