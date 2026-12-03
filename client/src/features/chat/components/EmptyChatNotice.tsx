const EmptyChatNotice = () => {
  return (
    <section className="flex max-w-md flex-col items-center gap-6 px-4 text-center">
      <h2 className="font-display text-3xl tracking-wider">Your Messages</h2>

      <p className="text-lg leading-relaxed text-text-body">
        <strong className="font-semibold text-foreground">Select</strong> a
        conversation or{" "}
        <strong className="font-semibold text-foreground">
          start a new one
        </strong>{" "}
        to begin sending messages.
      </p>

    </section>
  );
};

export { EmptyChatNotice };
