
import mongoose from "mongoose";
import AIChat from "./ai.model.js";

const MAX_MESSAGES_PER_CHAT = 200;

// Validate MongoDB ObjectId
const validateIds = (userId, collegeId) => {
  if (
    !mongoose.isValidObjectId(userId) ||
    !mongoose.isValidObjectId(collegeId)
  ) {
    throw new Error("Invalid user or college ID.");
  }
};

// Create new chat
export const createChat = async (userId, collegeId, prompt) => {
  validateIds(userId, collegeId);

  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new Error("Valid prompt is required.");
  }

  const cleanPrompt = prompt.trim();

  const title =
    cleanPrompt.length > 50
      ? `${cleanPrompt.substring(0, 50)}...`
      : cleanPrompt;

  return await AIChat.create({
    userId,
    collegeId,
    title: title || "New Chat",
    messages: [],
  });
};

// Get all chats of a user within their college
export const getUserChats = async (userId, collegeId) => {
  validateIds(userId, collegeId);

  return await AIChat.find({
    userId,
    collegeId,
  })
    .select("title createdAt updatedAt")
    .sort({ updatedAt: -1 })
    .limit(100)
    .lean();
};

// Get one chat with ownership and tenant verification
export const getChatById = async (chatId, userId, collegeId) => {
  if (!mongoose.isValidObjectId(chatId)) {
    throw new Error("Invalid chat ID.");
  }

  validateIds(userId, collegeId);

  return await AIChat.findOne({
    _id: chatId,
    userId,
    collegeId,
  });
};

// Save messages with ownership and tenant verification
export const saveChatMessages = async (
  chatId,
  userId,
  collegeId,
  userMessage,
  assistantMessage
) => {
  if (!mongoose.isValidObjectId(chatId)) {
    throw new Error("Invalid chat ID.");
  }

  validateIds(userId, collegeId);

  if (
    typeof userMessage !== "string" ||
    !userMessage.trim() ||
    typeof assistantMessage !== "string" ||
    !assistantMessage.trim()
  ) {
    throw new Error("Valid chat messages are required.");
  }

  const chat = await AIChat.findOne({
    _id: chatId,
    userId,
    collegeId,
  }).select("messages");

  if (!chat) {
    return null;
  }

  // Keep message count within the configured limit
  const remainingSlots = Math.max(
    0,
    MAX_MESSAGES_PER_CHAT - 2
  );

  const existingMessages = chat.messages.slice(-remainingSlots);

  const newMessages = [
    ...existingMessages,
    {
      role: "user",
      content: userMessage.trim(),
    },
    {
      role: "assistant",
      content: assistantMessage.trim(),
    },
  ];

  return await AIChat.findOneAndUpdate(
    {
      _id: chatId,
      userId,
      collegeId,
    },
    {
      $set: {
        messages: newMessages,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );
};

// Delete only the logged-in user's own chat
export const deleteChat = async (
  chatId,
  userId,
  collegeId
) => {
  if (!mongoose.isValidObjectId(chatId)) {
    throw new Error("Invalid chat ID.");
  }

  validateIds(userId, collegeId);

  return await AIChat.findOneAndDelete({
    _id: chatId,
    userId,
    collegeId,
  });
};
