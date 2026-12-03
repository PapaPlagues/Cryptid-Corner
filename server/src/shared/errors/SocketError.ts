type SocketError = {
  status: "error";
  message: string;
};

const createSocketError = (message: string) => {
  return {
    status: "error",
    message,
  } satisfies SocketError;
};

export { createSocketError };
export type { SocketError };
