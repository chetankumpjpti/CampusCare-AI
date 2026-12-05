
import mongoose from "mongoose";
import { generateAIResponse } from "./ai.service.js";


import {
  createChat,
  getUserChats,
  getChatById,
  saveChatMessages,
  deleteChat,
} from "./ai.chat.service.js";



export const chatWithAI = async (req, res) => {
  try {
    const { prompt, chatId } = req.body;

    // Validate prompt
    if (
      !prompt ||
      typeof prompt !== "string" ||
      !prompt.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid prompt.",
      });
    }

    if (prompt.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Prompt cannot exceed 2000 characters.",
      });
    }

    const userId = req.user.userId;
    const collegeId = req.tenantId;

    // Validate chat ID format
    if (chatId && !mongoose.isValidObjectId(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID format.",
      });
    }

    let existingChat = null;

    // Verify existing chat ownership
    if (chatId) {
      existingChat = await getChatById(
        chatId,
        userId,
        collegeId
      );

      if (!existingChat) {
        return res.status(404).json({
          success: false,
          message: "Chat not found.",
        });
      }
    }

    // Prepare previous conversation history
    const conversationHistory = existingChat
      ? existingChat.messages.map((message) => ({
          role: message.role,
          content: message.content,
        }))
      : [];

    // Generate AI response with conversation context
    const result = await generateAIResponse(
      prompt.trim(),
      conversationHistory
    );

    let chat;

    // Save messages in existing chat
    if (chatId) {
      chat = await saveChatMessages(
        chatId,
        userId,
        collegeId,
        prompt.trim(),
        result.response
      );
    } else {
      // Create new chat
      chat = await createChat(
        userId,
        collegeId,
        prompt.trim()
      );

      chat = await saveChatMessages(
        chat._id,
        userId,
        collegeId,
        prompt.trim(),
        result.response
      );
    }

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Unable to save chat messages.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "AI response generated and chat saved successfully.",
      data: {
        chatId: chat._id,
        title: chat.title,
        response: result.response,
        model: result.model,
        messages: chat.messages,
      },
    });
  } catch (error) {
    console.error("AI Controller Error:", error.message);

    return res.status(503).json({
      success: false,
      message: error.message || "AI service is currently unavailable.",
    });
  }
};



// Get all chats of logged-in user
export const getMyChats = async (req, res) => {
  try {
    const chats = await getUserChats(
      req.user.userId,
      req.tenantId
    );

    return res.status(200).json({
      success: true,
      message: "Chat history fetched successfully.",
      data: chats,
    });
  } catch (error) {
    console.error("Get Chats Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch chat history.",
    });
  }
};

// Get single chat by ID
export const getMyChatById = async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await getChatById(
      chatId,
      req.user.userId,
      req.tenantId
    );

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Chat fetched successfully.",
      data: chat,
    });
  } catch (error) {
    console.error("Get Chat Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch chat.",
    });
  }
};

export const deleteMyChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!mongoose.isValidObjectId(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID format.",
      });
    }

    const userId = req.user.userId;
    const collegeId = req.tenantId;

    const chat = await deleteChat(
      chatId,
      userId,
      collegeId
    );

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Chat deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Chat Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete chat.",
    });
  }
};