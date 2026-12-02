import { useParams } from "react-router";
import { UserProfile } from "@/features/users/components/UserProfile";

const UserPage = () => {
  const { userId } = useParams();

  if (!userId) {
    return <p>User not found</p>;
  }

  return (
    <div className="flex min-h-0 min-w-0 w-full flex-1 justify-center">
      <div className="feed-frame flex min-h-0 w-full max-w-[36rem] flex-col">
        <UserProfile userId={userId} />
      </div>
    </div>
  );
};

export { UserPage };
