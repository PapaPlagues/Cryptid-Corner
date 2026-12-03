import * as userQueries from "#features/users/user.queries.js";
import bcrypt from "bcrypt";

const seedGuestAccount = async () => {
  const guestUsername = process.env.GUEST_USERNAME;
  const guestPassword = process.env.GUEST_PASSWORD;

  if (!guestUsername || !guestPassword) {
    throw new Error(
      "Guest credentials are missing from environment variables.",
    );
  }

  const guest = await userQueries.getUserByUsername(guestUsername);
  if (!guest) {
    const hashedPassword = await bcrypt.hash(guestPassword, 10);
    await userQueries.createGuestUser(guestUsername, hashedPassword);
    console.log("Seeded guest account.");
    return;
  }

  if (guest.isGuest) return;
  if (guest.password !== guestPassword) {
    throw new Error(
      `The configured guest username "${guestUsername}" is already used by a regular account. Choose another GUEST_USERNAME.`,
    );
  }

  const hashedPassword = await bcrypt.hash(guestPassword, 10);
  await userQueries.markUserAsGuest(guest.id, hashedPassword);
  console.log("Secured existing guest account.");
};

export { seedGuestAccount };
