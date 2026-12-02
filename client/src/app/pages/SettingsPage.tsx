import { Settings } from "@/features/users/components/Settings/";

const SettingsPage = () => {
  return (
    <div className="flex min-h-0 min-w-0 w-full flex-1 justify-center">
      <div className="feed-frame flex min-h-0 w-full max-w-[36rem] flex-col">
        <Settings />
      </div>
    </div>
  );
};

export { SettingsPage };
