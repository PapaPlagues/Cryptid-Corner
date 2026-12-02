const ChatsList = () => {
  return (
    <a className="flex items-center gap-3 rounded-[14px] border border-transparent p-3 transition-colors hover:bg-secondary/60 border-sight-line bg-sight">
      <div className="avatar-ring size-12 shrink-0">
        {/* mothman or user image */}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate font-bold">name</span>
          <span className="shrink-0 text-[13px] text-muted-foreground">
            time
          </span>
        </div>
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <span className="truncate text-sm text-muted-foreground">
            preview
          </span>
        </div>
      </div>
    </a>
  );
};

export { ChatsList };
