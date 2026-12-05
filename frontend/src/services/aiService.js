
import api from "@/lib/api";

export const aiService = {
  // Send message to AI
  sendMessage: async (data) => {
    const response = await api.post("/ai/chat", data);
    return response.data;
  },

  // Get all chat history
  getMyChats: async () => {
    const response = await api.get("/ai/chats");
    return response.data;
  },

  // Get single chat
  getChatById: async (chatId) => {
    const response = await api.get(`/ai/chats/${chatId}`);
    return response.data;
  },

  // Delete chat
  deleteChat: async (chatId) => {
    const response = await api.delete(`/ai/chats/${chatId}`);
    return response.data;
  },
};
