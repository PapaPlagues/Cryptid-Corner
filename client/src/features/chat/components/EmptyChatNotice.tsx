const EmptyChatNotice = () => {
  return (
    <section className="flex max-w-md flex-col items-center gap-6 px-4 text-center">
      <h2 className="font-display text-3xl tracking-wider">Conversations</h2>

      <p className="text-lg leading-relaxed text-text-body">
        Choose a conversation or start a new one to chat with fellow
        enthusiasts.
      </p>

    </section>
  );
};

export { EmptyChatNotice };
