
import AIChat from "./ai.model.js";

export const createChat = async (userId, collegeId, prompt) => {
  const title =
    prompt.trim().length > 50
      ? `${prompt.trim().substring(0, 50)}...`
      : prompt.trim();

  const chat = await AIChat.create({
    userId,
    collegeId,
    title: title || "New Chat",
    messages: [],
  });

  return chat;
};

export const getUserChats = async (userId, collegeId) => {
  return await AIChat.find({
    userId,
    collegeId,
  })
    .select("title createdAt updatedAt")
    .sort({ updatedAt: -1 });
};

export const getChatById = async (chatId, userId, collegeId) => {
  return await AIChat.findOne({
    _id: chatId,
    userId,
    collegeId,
  });
};

export const saveChatMessages = async (
  chatId,
  userId,
  collegeId,
  userMessage,
  assistantMessage
) => {
  return await AIChat.findOneAndUpdate(
    {
      _id: chatId,
      userId,
      collegeId,
    },
    {
      $push: {
        messages: {
          $each: [
            {
              role: "user",
              content: userMessage,
            },
            {
              role: "assistant",
              content: assistantMessage,
            },
          ],
        },
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );
};

export const deleteChat = async (
  chatId,
  userId,
  collegeId
) => {
  return await AIChat.findOneAndDelete({
    _id: chatId,
    userId,
    collegeId,
  });
};
