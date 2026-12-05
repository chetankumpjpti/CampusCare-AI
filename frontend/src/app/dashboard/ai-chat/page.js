
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bot,
  Send,
  Plus,
  MessageSquare,
  Trash2,
  ArrowLeft,
  LoaderCircle,
  Sparkles,
  UserRound,
} from "lucide-react";
import Swal from "sweetalert2";

import { aiService } from "@/services/aiService";

export default function AIChatPage() {
  const router = useRouter();
  const bottomRef = useRef(null);

  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [chatId, setChatId] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchChats = async () => {
    try {
      const response = await aiService.getMyChats();
      setChats(response.data || []);
    } catch (error) {
      console.error("Chat history error:", error);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setChatId(null);
    setMessages([]);
    setPrompt("");
  };

  const openChat = async (id) => {
    try {
      setLoading(true);

      const response = await aiService.getChatById(id);
      const chat = response.data;

      setChatId(chat._id);
      setMessages(chat.messages || []);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Unable to open chat",
        text: error.response?.data?.message || "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e?.preventDefault();

    const text = prompt.trim();

    if (!text || sending) return;

    const userMessage = {
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setPrompt("");
    setSending(true);

    try {
      const response = await aiService.sendMessage({
        prompt: text,
        ...(chatId && { chatId }),
      });

      const data = response.data;

      setChatId(data.chatId);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response,
        },
      ]);

      await fetchChats();
    } catch (error) {
      console.error("AI message error:", error);

      setMessages((prev) => prev.filter(
        (message, index) =>
          !(index === prev.length - 1 &&
            message === userMessage)
      ));

      setPrompt(text);

      Swal.fire({
        icon: "error",
        title: "AI Response Failed",
        text:
          error.response?.data?.message ||
          "AI service is currently unavailable.",
        confirmButtonColor: "#1d4ed8",
      });
    } finally {
      setSending(false);
    }
  };

  const deleteChat = async (id) => {
    const result = await Swal.fire({
      title: "Delete conversation?",
      text: "This conversation will be permanently deleted.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      await aiService.deleteChat(id);

      setChats((prev) => prev.filter(
        (chat) => chat._id !== id
      ));

      if (chatId === id) {
        startNewChat();
      }

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Chat deleted",
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Delete failed",
        text: error.response?.data?.message || "Please try again.",
      });
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">

      {/* Sidebar */}
      <aside className="flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white max-md:w-20">

        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-5">
          <div className="rounded-xl bg-blue-700 p-2.5 text-white">
            <Bot size={24} />
          </div>

          <div className="max-md:hidden">
            <h1 className="font-bold text-slate-900">
              CampusCare AI
            </h1>
            <p className="text-xs text-slate-500">
              Smart Campus Assistant
            </p>
          </div>
        </div>

        <div className="p-4">
          <button
            onClick={startNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <Plus size={19} />
            <span className="max-md:hidden">New Chat</span>
          </button>

          <button
            onClick={() => router.push("/dashboard")}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
            <span className="max-md:hidden">Dashboard</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400 max-md:hidden">
            Recent Conversations
          </p>

          {loading && (
            <div className="flex justify-center py-5">
              <LoaderCircle className="animate-spin text-blue-600" />
            </div>
          )}

          {!loading && chats.map((chat) => (
            <div
              key={chat._id}
              className={`group mb-1 flex items-center gap-2 rounded-xl px-3 py-3 transition ${
                chatId === chat._id
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <button
                onClick={() => openChat(chat._id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <MessageSquare size={17} className="shrink-0" />
                <span className="truncate text-sm max-md:hidden">
                  {chat.title || "New Conversation"}
                </span>
              </button>

              <button
                onClick={() => deleteChat(chat._id)}
                className="text-slate-400 opacity-0 transition hover:text-red-600 group-hover:opacity-100 max-md:hidden"
                title="Delete chat"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <Sparkles className="shrink-0 text-blue-600" size={20} />
            <span className="text-xs font-medium text-slate-600 max-md:hidden">
              Powered by CampusCare AI
            </span>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex min-w-0 flex-1 flex-col">

        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div>
            <h2 className="font-bold text-slate-900">
              AI Campus Assistant
            </h2>
            <p className="text-xs text-slate-500">
              Ask anything about your campus
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            AI Assistant
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">

          {messages.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center text-center">
              <div className="rounded-3xl bg-blue-100 p-5 text-blue-700">
                <Bot size={42} />
              </div>

              <h2 className="mt-6 text-2xl font-bold text-slate-900">
                How can I help you?
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                I am your CampusCare AI assistant. Ask me about
                complaints, campus facilities, or student support.
              </p>

              <div className="mt-7 grid w-full max-w-xl gap-3 sm:grid-cols-2">
                {[
                  "How do I submit a complaint?",
                  "How can I track my complaint?",
                  "What should I do if Wi-Fi is not working?",
                  "How can I contact college administration?",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setPrompt(suggestion)}
                    className="rounded-xl border border-slate-200 bg-white p-4 text-left text-sm text-slate-600 transition hover:border-blue-300 hover:bg-blue-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-6">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  {message.role !== "user" && (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white">
                      <Bot size={20} />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 ${
                      message.role === "user"
                        ? "bg-blue-700 text-white"
                        : "border border-slate-200 bg-white text-slate-700 shadow-sm"
                    }`}
                  >
                    {message.content}
                  </div>

                  {message.role === "user" && (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-600">
                      <UserRound size={19} />
                    </div>
                  )}
                </div>
              ))}

              {sending && (
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-700 p-2 text-white">
                    <Bot size={19} />
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
                    <LoaderCircle className="inline animate-spin" size={16} />
                    <span className="ml-2">AI is thinking...</span>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Message Input */}
        <div className="border-t border-slate-200 bg-white p-4 sm:px-8 sm:py-5">
          <form
            onSubmit={sendMessage}
            className="mx-auto flex max-w-3xl items-end gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-2 focus-within:border-blue-400"
          >
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask your campus-related question..."
              rows={1}
              maxLength={2000}
              className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />

            <button
              type="submit"
              disabled={!prompt.trim() || sending}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {sending ? (
                <LoaderCircle size={20} className="animate-spin" />
              ) : (
                <Send size={19} />
              )}
            </button>
          </form>

          <p className="mt-3 text-center text-[11px] text-slate-400">
            CampusCare AI can make mistakes. Verify important information.
          </p>
        </div>

      </main>
    </div>
  );
}
