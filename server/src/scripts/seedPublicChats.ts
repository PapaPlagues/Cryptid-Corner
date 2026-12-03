import * as publicChatQueries from "#features/chat/publicChat.queries.js";

const seedPublicChats = async () => {
  try {
    let chats = await publicChatQueries.getPublicChats();

    if (!chats || chats.length === 0) {
      const chat = await publicChatQueries.createPublicChat("Global Chat");
      chats = [chat];

      console.log("Seeding public chats");
    }

    return chats;
  } catch (err) {
    console.error("Unable to seed public chats:", err);
    throw err;
  }
};

export { seedPublicChats };
