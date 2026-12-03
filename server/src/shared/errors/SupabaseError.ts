class SupabaseError extends Error {
  status: number;

  constructor(message = "Unable to upload to supabase") {
    super(message);
    this.name = "Supabase error";
    this.status = 500;
  }
}

export { SupabaseError };
