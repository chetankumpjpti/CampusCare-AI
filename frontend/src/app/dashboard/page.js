
"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  GraduationCap,
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Menu,
  Bell,
  UserRound,
  ArrowUpRight,
  FileText,
  X,
  Bot,
  LogOut,
  Check,
  CheckCheck,
  BellRing,
} from "lucide-react";

import api from "@/lib/api";
import { complaintService } from "@/services/complaintService";
import { notificationService } from "@/services/notificationService";

export default function StudentDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [greeting, setGreeting] = useState("Welcome");
  const [currentDate, setCurrentDate] = useState("");

  // Notification States
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationActionLoading, setNotificationActionLoading] =
    useState(false);

  const notificationRef = useRef(null);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      setNotificationsLoading(true);

      const response = await notificationService.getNotifications();

      setNotifications(response.notifications || []);
    } catch (error) {
      console.error("Notification fetch error:", error);
    } finally {
      setNotificationsLoading(false);
    }
  };

  // Load Notifications
  useEffect(() => {
    fetchNotifications();
  }, []);

  // Close Notification Dropdown on Outside Click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Mark Single Notification as Read
  const handleMarkAsRead = async (id) => {
    try {
      setNotificationActionLoading(true);

      await notificationService.markAsRead(id);

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id
            ? {
                ...item,
                isRead: true,
                readAt: new Date().toISOString(),
              }
            : item
        )
      );
    } catch (error) {
      console.error("Mark as read error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to update",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#1d4ed8",
      });
    } finally {
      setNotificationActionLoading(false);
    }
  };

  // Mark All Notifications as Read
  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0 || notificationActionLoading) return;

    try {
      setNotificationActionLoading(true);

      await notificationService.markAllAsRead();

      const readTime = new Date().toISOString();

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          isRead: true,
          readAt: item.readAt || readTime,
        }))
      );
    } catch (error) {
      console.error("Mark all as read error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to update",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#1d4ed8",
      });
    } finally {
      setNotificationActionLoading(false);
    }
  };

  // Toggle Notification Dropdown
  const handleNotificationToggle = () => {
    const nextState = !showNotifications;

    setShowNotifications(nextState);

    if (nextState) {
      fetchNotifications();
    }
  };

  // Format Notification Date
  const formatNotificationDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Greeting and Date
  useEffect(() => {
    const now = new Date();
    const hour = now.getHours();

    if (hour < 12) {
      setGreeting("Good Morning");
    } else if (hour < 17) {
      setGreeting("Good Afternoon");
    } else {
      setGreeting("Good Evening");
    }

    setCurrentDate(
      now.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }, []);

  // Fetch Dashboard Data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const userResponse = await api.get("/auth/me");

        const currentUser =
          userResponse.data.user ||
          userResponse.data.data?.user ||
          userResponse.data.data ||
          userResponse.data;

        setUser(currentUser);

        try {
          const complaintResponse = await complaintService.getMyComplaints();

          setComplaints(complaintResponse.complaints || []);
        } catch (error) {
          console.error("Complaints fetch error:", error);
          setComplaints([]);
        } finally {
          setComplaintsLoading(false);
        }
      } catch (error) {
        console.error("Dashboard authentication error:", error);
        router.replace("/");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [router]);

  // Logout
  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out of your account.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) return;

    try {
      setLoggingOut(true);

      await api.post("/auth/logout");

      await Swal.fire({
        icon: "success",
        title: "Logged Out",
        text: "You have successfully logged out.",
        timer: 1200,
        showConfirmButton: false,
      });

      router.replace("/");
    } catch (error) {
      console.error("Logout error:", error);

      Swal.fire({
        icon: "error",
        title: "Logout Failed",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#1d4ed8",
      });
    } finally {
      setLoggingOut(false);
    }
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const firstName = user.name?.split(" ")[0] || "Student";

  // Complaint Statistics
  const stats = [
    {
      title: "Total Complaints",
      value: complaints.length,
      detail: "All submitted complaints",
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pending",
      value: complaints.filter((c) => c.status === "pending").length,
      detail: "Waiting for review",
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "In Progress",
      value: complaints.filter((c) => c.status === "in_progress").length,
      detail: "Currently being handled",
      icon: AlertCircle,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Resolved",
      value: complaints.filter((c) => c.status === "resolved").length,
      detail: "Successfully completed",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  const getStatusStyle = (status) => {
    switch (status) {
      case "resolved":
        return "bg-emerald-50 text-emerald-700";
      case "in_progress":
        return "bg-violet-50 text-violet-700";
      case "rejected":
        return "bg-red-50 text-red-700";
      default:
        return "bg-amber-50 text-amber-700";
    }
  };

  const formatStatus = (status) => {
    return status?.replace("_", " ") || "Pending";
  };

  const formatCategory = (category) => {
    return category?.replace("_", " ") || "Other";
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-slate-50 text-slate-800">
      {/* Mobile Overlay */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white shadow-md shadow-blue-700/20">
              <GraduationCap size={23} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                CampusCare
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-blue-600">
                Student Portal
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Main Menu
          </p>

          <button
            onClick={() => {
              router.push("/dashboard");
              setMobileMenu(false);
            }}
            className="flex w-full items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700"
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            onClick={() => {
              router.push("/dashboard/my-complaints");
              setMobileMenu(false);
            }}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-blue-700"
          >
            <ClipboardList size={19} />
            My Complaints
          </button>

          <button
            onClick={() => {
              router.push("/dashboard/submit-complaint");
              setMobileMenu(false);
            }}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-blue-700"
          >
            <PlusCircle size={19} />
            Submit Complaint
          </button>

          <button
            onClick={() => {
              router.push("/dashboard/ai-chat");
              setMobileMenu(false);
            }}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            <Bot size={19} />
            AI Chat
            <span className="ml-auto rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
              AI
            </span>
          </button>
        </div>

        {/* Sidebar Profile */}
        <div className="shrink-0 border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {user.name}
              </p>
              <p className="text-xs text-slate-500">Student Account</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut size={19} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main Layout */}
      <main className="min-h-screen min-w-0 w-full lg:ml-64 lg:w-[calc(100%-16rem)]">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenu(true)}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              >
                <Menu size={22} />
              </button>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Student Portal / Overview
                </p>
                <h2 className="text-lg font-bold text-slate-900">
                  Dashboard
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Notification Bell and Dropdown */}
              <div className="relative" ref={notificationRef}>
                <button
                  onClick={handleNotificationToggle}
                  aria-label="Notifications"
                  aria-expanded={showNotifications}
                  className={`relative rounded-xl border p-2.5 transition ${
                    showNotifications
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-slate-200 text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <Bell size={19} />

                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-600 px-1 text-[10px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 top-full z-50 mt-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 sm:w-96">
                    {/* Dropdown Header */}
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900">
                            Notifications
                          </h3>

                          {unreadCount > 0 && (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                              {unreadCount} New
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-xs text-slate-500">
                          Stay updated with campus activities
                        </p>
                      </div>

                      <button
                        onClick={() => setShowNotifications(false)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        aria-label="Close notifications"
                      >
                        <X size={17} />
                      </button>
                    </div>

                    {/* Mark All as Read */}
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
                      <span className="text-xs font-medium text-slate-500">
                        Recent updates
                      </span>

                      <button
                        onClick={handleMarkAllAsRead}
                        disabled={
                          unreadCount === 0 || notificationActionLoading
                        }
                        className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 transition hover:text-blue-900 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <CheckCheck size={14} />
                        Mark all as read
                      </button>
                    </div>

                    {/* Notification List */}
                    <div className="max-h-[380px] overflow-y-auto">
                      {notificationsLoading ? (
                        <div className="flex flex-col items-center py-10">
                          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                          <p className="mt-3 text-xs text-slate-500">
                            Loading notifications...
                          </p>
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center px-5 py-10 text-center">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                            <BellRing size={25} />
                          </div>

                          <h4 className="mt-4 text-sm font-bold text-slate-800">
                            No notifications yet
                          </h4>

                          <p className="mt-1 text-xs text-slate-500">
                            You're all caught up. New updates will appear here.
                          </p>
                        </div>
                      ) : (
                        notifications.map((notification) => (
                          <div
                            key={notification._id}
                            className={`border-b border-slate-100 px-4 py-4 transition last:border-b-0 ${
                              notification.isRead
                                ? "bg-white"
                                : "bg-blue-50/60"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                  notification.isRead
                                    ? "bg-slate-100 text-slate-500"
                                    : "bg-blue-100 text-blue-700"
                                }`}
                              >
                                <Bell size={17} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <h4
                                    className={`text-sm ${
                                      notification.isRead
                                        ? "font-medium text-slate-700"
                                        : "font-bold text-slate-900"
                                    }`}
                                  >
                                    {notification.title}
                                  </h4>

                                  {!notification.isRead && (
                                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                                  )}
                                </div>

                                <p className="mt-1 break-words text-xs leading-5 text-slate-600">
                                  {notification.message}
                                </p>

                                <div className="mt-2 flex items-center justify-between gap-2">
                                  <span className="text-[10px] text-slate-400">
                                    {formatNotificationDate(
                                      notification.createdAt
                                    )}
                                  </span>

                                  {!notification.isRead && (
                                    <button
                                      onClick={() =>
                                        handleMarkAsRead(notification._id)
                                      }
                                      disabled={notificationActionLoading}
                                      className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-blue-700 transition hover:text-blue-900 disabled:opacity-50"
                                    >
                                      <Check size={13} />
                                      Mark as read
                                    </button>
                                  )}

                                  {notification.isRead && (
                                    <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-600">
                                      <CheckCheck size={13} />
                                      Read
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Dropdown Footer */}
                    <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-center">
                      <p className="text-[11px] font-medium text-slate-500">
                        CampusCare AI · Student Notifications
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile */}
              <div className="hidden items-center gap-3 border-l border-slate-200 pl-4 sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <UserRound size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {user.name}
                  </p>
                  <p className="text-xs text-slate-500">Student</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <div className="mx-auto w-full min-w-0 max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {/* Welcome Section */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-800 to-indigo-700 p-6 text-white shadow-lg shadow-blue-900/10 sm:p-8">
            <div className="relative z-10 max-w-xl">
              <p className="mb-2 text-sm font-medium text-blue-100">
                Welcome to CampusCare AI
              </p>

              <h1 className="text-2xl font-bold sm:text-3xl">
                Hello, {firstName}! 👋
              </h1>

              <p className="mt-3 text-sm leading-6 text-blue-100">
                Your voice matters. Submit campus-related complaints, track
                their progress, and help us make your campus better.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => router.push("/dashboard/submit-complaint")}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-800 shadow-sm transition hover:bg-blue-50"
                >
                  <PlusCircle size={18} />
                  Submit a Complaint
                  <ArrowUpRight size={17} />
                </button>

                <button
                  onClick={() => router.push("/dashboard/ai-chat")}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  <Bot size={18} />
                  Ask AI Assistant
                </button>
              </div>
            </div>

            <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
            <div className="absolute -bottom-28 right-32 h-64 w-64 rounded-full border-[35px] border-white/10" />
          </section>

          {/* Complaint Statistics */}
          <section className="mt-8">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900">
                Complaint Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Track the status of your campus complaints.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`rounded-xl p-3 ${item.color}`}>
                        <Icon size={21} />
                      </div>

                      <ArrowUpRight size={18} className="text-slate-300" />
                    </div>

                    <p className="mt-5 text-sm font-medium text-slate-500">
                      {item.title}
                    </p>

                    <h3 className="mt-1 text-3xl font-bold text-slate-900">
                      {complaintsLoading ? "—" : item.value}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent Complaints */}
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:px-6">
              <div>
                <h2 className="font-bold text-slate-900">
                  Recent Complaints
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your latest complaint activity
                </p>
              </div>

              <button
                onClick={() => router.push("/dashboard/my-complaints")}
                className="text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                View All
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {complaintsLoading ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Loading complaints...
                </div>
              ) : complaints.length === 0 ? (
                <div className="flex flex-col items-center px-5 py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <FileText size={29} />
                  </div>

                  <h3 className="mt-5 font-bold text-slate-800">
                    No complaints yet
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    You haven't submitted any complaints. If you face an issue
                    on campus, let us know.
                  </p>

                  <button
                    onClick={() => router.push("/dashboard/submit-complaint")}
                    className="mt-5 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                  >
                    Submit Your First Complaint
                  </button>
                </div>
              ) : (
                complaints.slice(0, 5).map((complaint) => (
                  <div
                    key={complaint._id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-slate-50 sm:px-6"
                  >
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-slate-800">
                        {complaint.title}
                      </h3>

                      <p className="mt-1 text-xs capitalize text-slate-500">
                        {formatCategory(complaint.category)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                        complaint.status
                      )}`}
                    >
                      {formatStatus(complaint.status)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Footer */}
          <footer className="py-7 text-center text-xs text-slate-400">
            © 2026 CampusCare AI. Making campuses better together.
          </footer>
        </div>
      </main>
    </div>
  );
}
