
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  GraduationCap,
  LayoutDashboard,
  ClipboardList,
  Users,
  LogOut,
  Menu,
  X,
  RefreshCw,
  Bell,
  BarChart3,
  Search,
  Plus,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  Send,
  Eye,
  Building2,
} from "lucide-react";

import api from "@/lib/api";

export default function HODNoticesPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [department, setDepartment] = useState(null);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [publishingId, setPublishingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "general",
    targetAudience: ["student", "faculty"],
    expiresAt: "",
  });

  const fetchNotices = async () => {
    try {
      setLoading(true);

      const userResponse = await api.get("/auth/me");
      const currentUser = userResponse.data.user;

      if (currentUser.role !== "hod") {
        router.replace("/");
        return;
      }

      setUser(currentUser);

      const response = await api.get("/notices/hod");

      setDepartment(response.data.department || null);
      setNotices(response.data.notices || []);
    } catch (error) {
      console.error("HOD Notices Error:", error);

      if (error.response?.status === 401) {
        router.replace("/");
      } else {
        Swal.fire({
          icon: "error",
          title: "Unable to Load Notices",
          text:
            error.response?.data?.message ||
            "Please refresh the page and try again.",
          confirmButtonColor: "#4f46e5",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const resetForm = () => {
    setForm({
      title: "",
      content: "",
      category: "general",
      targetAudience: ["student", "faculty"],
      expiresAt: "",
    });
  };

  const handleAudienceChange = (audience) => {
    setForm((previous) => ({
      ...previous,
      targetAudience: previous.targetAudience.includes(audience)
        ? previous.targetAudience.filter((item) => item !== audience)
        : [...previous.targetAudience, audience],
    }));
  };

  const createNotice = async (event) => {
    event.preventDefault();

    if (!form.title.trim() || !form.content.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields",
        text: "Please enter notice title and content.",
      });
      return;
    }

    if (form.targetAudience.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Target Audience Required",
        text: "Please select at least one audience.",
      });
      return;
    }

    try {
      setCreating(true);

      const payload = {
        title: form.title.trim(),
        content: form.content.trim(),
        category: form.category,
        targetAudience: form.targetAudience,
        ...(form.expiresAt && {
          expiresAt: new Date(form.expiresAt).toISOString(),
        }),
      };

      const response = await api.post("/notices", payload);

      setNotices((previous) => [
        response.data.notice,
        ...previous,
      ]);

      setShowModal(false);
      resetForm();

      await Swal.fire({
        icon: "success",
        title: "Notice Created",
        text: "Your notice has been saved as a draft.",
        timer: 1600,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Create Notice Error:", error);

      Swal.fire({
        icon: "error",
        title: "Creation Failed",
        text:
          error.response?.data?.message ||
          "Unable to create notice.",
      });
    } finally {
      setCreating(false);
    }
  };

  const publishNotice = async (noticeId) => {
    const result = await Swal.fire({
      title: "Publish Notice?",
      text: "This notice will be visible to the selected audience.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Publish",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#4f46e5",
    });

    if (!result.isConfirmed) return;

    try {
      setPublishingId(noticeId);

      const response = await api.patch(
        `/notices/${noticeId}/publish`
      );

      setNotices((previous) =>
        previous.map((notice) =>
          notice._id === noticeId
            ? { ...notice, ...response.data.notice }
            : notice
        )
      );

      await Swal.fire({
        icon: "success",
        title: "Notice Published",
        text:
          response.data.message ||
          "Notice published successfully.",
        timer: 1600,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Publish Notice Error:", error);

      Swal.fire({
        icon: "error",
        title: "Publish Failed",
        text:
          error.response?.data?.message ||
          "Unable to publish notice.",
      });
    } finally {
      setPublishingId(null);
    }
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Logout?",
      text: "Are you sure you want to logout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Logout",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      setLoggingOut(true);
      await api.post("/auth/logout");
      router.replace("/");
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Logout Failed",
        text: error.response?.data?.message || "Please try again.",
      });
    } finally {
      setLoggingOut(false);
    }
  };

  const filteredNotices = notices.filter((notice) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      !searchText ||
      notice.title?.toLowerCase().includes(searchText) ||
      notice.content?.toLowerCase().includes(searchText) ||
      notice.category?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "all" || notice.status === statusFilter;

    const matchesCategory =
      categoryFilter === "all" || notice.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const stats = [
    {
      title: "Total Notices",
      value: notices.length,
      icon: FileText,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Published",
      value: notices.filter((n) => n.status === "published").length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Drafts",
      value: notices.filter((n) => n.status === "draft").length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Archived",
      value: notices.filter((n) => n.status === "archived").length,
      icon: AlertCircle,
      color: "bg-slate-100 text-slate-600",
    },
  ];

  const getStatusStyle = (status) => {
    switch (status) {
      case "published":
        return "bg-emerald-50 text-emerald-700";
      case "archived":
        return "bg-slate-100 text-slate-600";
      default:
        return "bg-amber-50 text-amber-700";
    }
  };

  const formatText = (value) => {
    if (!value) return "N/A";

    return String(value)
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const firstName = user?.name?.split(" ")[0] || "HOD";

  if (loading && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading Department Notices...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={24} />
            </div>

            <div>
              <h1 className="font-bold text-slate-900">
                CampusCare AI
              </h1>
              <p className="text-xs text-slate-400">HOD Portal</p>
            </div>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="text-slate-500 lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        <div className="flex-1 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Management
          </p>

          <button
            onClick={() => {
              router.push("/hod/dashboard");
              setMobileMenu(false);
            }}
            className="mb-2 flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50"
          >
            <LayoutDashboard size={19} className="shrink-0" />
            Dashboard
          </button>

          <button
            onClick={() => {
              router.push("/hod/complaints");
              setMobileMenu(false);
            }}
            className="mb-2 flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50"
          >
            <ClipboardList size={19} className="shrink-0" />
            Department Complaints
          </button>

          <button
            onClick={() => {
              router.push("/hod/faculty");
              setMobileMenu(false);
            }}
            className="mb-2 flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50"
          >
            <Users size={19} className="shrink-0" />
            Faculty Management
          </button>

          <button
            onClick={() => setMobileMenu(false)}
            className="mb-2 flex w-full items-center gap-3 whitespace-nowrap rounded-xl bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700"
          >
            <Bell size={19} className="shrink-0" />
            Department Notices
          </button>

          <button
            onClick={() => {
              router.push("/hod/reports");
              setMobileMenu(false);
            }}
            className="flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50"
          >
            <BarChart3 size={19} className="shrink-0" />
            Reports & Analytics
          </button>
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {user.name}
              </p>
              <p className="text-xs text-slate-400">HOD Account</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            <LogOut size={19} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="text-slate-600 lg:hidden"
            >
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Department Notices
              </h2>
              <p className="hidden text-xs text-slate-400 sm:block">
                Create and manage department notices
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchNotices}
              disabled={loading}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
              title="Refresh notices"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              {firstName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="mx-auto max-w-7xl p-5 sm:p-8">
          {/* Welcome */}
          <section className="mb-8 rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg">
            <p className="text-sm font-medium text-indigo-100">
              HOD Notice Management
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Department Notices
            </h1>

            <p className="mt-2 text-sm text-indigo-100">
              Create, publish and manage announcements for your department.
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm text-indigo-100">
              <Building2 size={17} />
              {department?.name || "Department"}
              {department?.code ? ` (${department.code})` : ""}
            </div>
          </section>

          {/* Stats */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                      <Icon size={21} />
                    </div>
                  </div>

                  <h3 className="mt-5 text-3xl font-bold text-slate-900">
                    {loading ? "—" : item.value}
                  </h3>

                  <p className="mt-1 text-sm font-semibold text-slate-600">
                    {item.title}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Filters */}
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-bold text-slate-900">
                  All Department Notices
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Search and filter your department notices
                </p>
              </div>

              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus size={17} />
                Create Notice
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search notices..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="all">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="all">All Categories</option>
                <option value="academic">Academic</option>
                <option value="examination">Examination</option>
                <option value="event">Event</option>
                <option value="holiday">Holiday</option>
                <option value="general">General</option>
                <option value="other">Other</option>
              </select>
            </div>
          </section>

          {/* Notices */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="font-bold text-slate-900">
                  Notice Records
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Showing {filteredNotices.length} of {notices.length} notices
                </p>
              </div>

              <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">
                {filteredNotices.length} Records
              </span>
            </div>

            {loading ? (
              <div className="py-14 text-center text-sm text-slate-400">
                Loading notices...
              </div>
            ) : filteredNotices.length === 0 ? (
              <div className="flex flex-col items-center px-5 py-14 text-center">
                <FileText size={40} className="mb-3 text-slate-300" />
                <p className="font-semibold text-slate-600">
                  {notices.length === 0
                    ? "No department notices yet"
                    : "No matching notices"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {notices.length === 0
                    ? "Create your first department notice to get started."
                    : "Try changing your search or filters."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredNotices.map((notice) => (
                  <div
                    key={notice._id}
                    className="p-5 transition hover:bg-slate-50 sm:p-6"
                  >
                    <div className="flex flex-col justify-between gap-5 xl:flex-row">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-slate-900">
                            {notice.title}
                          </h3>

                          <span className={`rounded-lg px-3 py-2 text-xs font-bold ${getStatusStyle(notice.status)}`}>
                            {formatText(notice.status)}
                          </span>

                          <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">
                            {formatText(notice.category)}
                          </span>
                        </div>

                        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                          {notice.content}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                          <span>
                            Audience:{" "}
                            <strong className="text-slate-700">
                              {notice.targetAudience?.map(formatText).join(", ") || "N/A"}
                            </strong>
                          </span>

                          <span className="inline-flex items-center gap-1">
                            <CalendarDays size={14} />
                            {notice.createdAt
                              ? new Date(notice.createdAt).toLocaleDateString("en-IN")
                              : "N/A"}
                          </span>

                          {notice.publishedAt && (
                            <span className="inline-flex items-center gap-1 text-emerald-700">
                              <CheckCircle2 size={14} />
                              Published:{" "}
                              {new Date(notice.publishedAt).toLocaleDateString("en-IN")}
                            </span>
                          )}
                        </div>
                      </div>

                      {notice.status === "draft" && (
                        <div className="flex shrink-0 items-start">
                          <button
                            onClick={() => publishNotice(notice._id)}
                            disabled={publishingId === notice._id}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                          >
                            <Send size={15} />
                            {publishingId === notice._id
                              ? "Publishing..."
                              : "Publish Notice"}
                          </button>
                        </div>
                      )}

                      {notice.status === "published" && (
                        <span className="inline-flex h-fit items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                          <Eye size={15} />
                          Live
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <footer className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
            <p>© 2026 CampusCare AI. All rights reserved.</p>
            <p>Smart Campus Management Platform</p>
          </footer>
        </main>
      </div>

      {/* Create Notice Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !creating) {
              setShowModal(false);
              resetForm();
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Create Department Notice
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Create a notice for {department?.name || "your department"}.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                disabled={creating}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={createNotice} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Notice Title *
                </label>
                <input
                  type="text"
                  required
                  maxLength={150}
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Enter notice title"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Notice Content *
                </label>
                <textarea
                  required
                  rows={5}
                  maxLength={5000}
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  placeholder="Write your notice details..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="academic">Academic</option>
                    <option value="examination">Examination</option>
                    <option value="event">Event</option>
                    <option value="holiday">Holiday</option>
                    <option value="general">General</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="date"
                    min={new Date().toLocaleDateString("en-CA")}
                    value={form.expiresAt}
                    onChange={(e) =>
                      setForm({ ...form, expiresAt: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Target Audience *
                </label>

                <div className="flex flex-wrap gap-3">
                  {[
                    { value: "student", label: "Students" },
                    { value: "faculty", label: "Faculty" },
                    { value: "hod", label: "HOD" },
                  ].map((audience) => (
                    <label
                      key={audience.value}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
                        form.targetAudience.includes(audience.value)
                          ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 text-slate-600"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={form.targetAudience.includes(audience.value)}
                        onChange={() => handleAudienceChange(audience.value)}
                        className="h-4 w-4 accent-indigo-600"
                      />
                      {audience.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  disabled={creating}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  {creating ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Save as Draft
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
