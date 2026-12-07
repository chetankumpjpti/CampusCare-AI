"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  GraduationCap,
  LayoutDashboard,
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertCircle,
  LogOut,
  UserRound,
  RefreshCw,
  Menu,
  X,
  FileText,
  PlayCircle,
  CheckCircle,
  Search,
  Filter,
  CalendarDays,
} from "lucide-react";

import api from "@/lib/api";

export default function FacultyComplaints() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchComplaints = async () => {
    try {
      setLoading(true);

      const userResponse = await api.get("/auth/me");

      const currentUser =
        userResponse.data.user ||
        userResponse.data.data?.user ||
        userResponse.data.data ||
        userResponse.data;

      if (currentUser.role !== "faculty") {
        await Swal.fire({
          icon: "error",
          title: "Access Denied",
          text: "This page is only for Faculty.",
        });

        router.replace("/");
        return;
      }

      setUser(currentUser);

      const response = await api.get("/complaints/faculty/assigned");
      setComplaints(response.data.complaints || []);
    } catch (error) {
      console.error("Faculty complaints error:", error);

      if (error.response?.status === 401) {
        router.replace("/");
      } else {
        Swal.fire({
          icon: "error",
          title: "Unable to load complaints",
          text:
            error.response?.data?.message ||
            "Please refresh the page and try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const updateStatus = async (complaintId, status) => {
    try {
      setActionId(complaintId);

      const response = await api.patch(
        `/complaints/faculty/${complaintId}/status`,
        { status },
      );

      setComplaints((previous) =>
        previous.map((complaint) =>
          complaint._id === complaintId
            ? { ...complaint, ...response.data.complaint }
            : complaint,
        ),
      );

      await Swal.fire({
        icon: "success",
        title: "Status Updated",
        text: response.data.message || "Complaint status updated.",
        timer: 1400,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Complaint status update error:", error);

      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message || "Unable to update complaint status.",
      });
    } finally {
      setActionId(null);
    }
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out of your account.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Logout",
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

  const firstName = user?.name?.split(" ")[0] || "Faculty";

  const filteredComplaints = complaints.filter((complaint) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      complaint.title?.toLowerCase().includes(searchText) ||
      complaint.description?.toLowerCase().includes(searchText) ||
      complaint.category?.toLowerCase().includes(searchText) ||
      complaint.studentId?.name?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "all" || complaint.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = [
    {
      title: "Total Assigned",
      value: complaints.length,
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pending",
      value: complaints.filter((c) => c.status === "pending").length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "In Progress",
      value: complaints.filter((c) => c.status === "in_progress").length,
      icon: AlertCircle,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Resolved",
      value: complaints.filter((c) => c.status === "resolved").length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  const statusStyle = (status) => {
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

  const formatText = (value) => value?.replaceAll("_", " ") || "Not available";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading Assigned Complaints...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
              <GraduationCap size={23} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">CampusCare</h1>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-600">
                Faculty Portal
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="rounded-lg p-2 text-slate-500 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 px-4 py-7">
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
            Main Menu
          </p>

          <button
            onClick={() => router.push("/faculty/dashboard")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <div className="mt-2 flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
            <ClipboardList size={19} />
            Assigned Complaints
          </div>
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {firstName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="text-xs text-slate-500">Faculty Account</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            <LogOut size={19} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      <main className="min-h-screen min-w-0 lg:ml-64">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-xl">
          <div className="flex min-h-20 items-center justify-between gap-4 px-5 py-3 sm:px-8">
            {/* Left Section */}
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => setMobileMenu(true)}
                className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:bg-blue-50 hover:text-blue-700 lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2 text-xs font-medium text-slate-400">
                  <span>CampusCare</span>
                  <span>/</span>
                  <span className="text-blue-600">Faculty Portal</span>
                </div>

                <h2 className="truncate text-xl font-bold tracking-tight text-slate-900">
                  Assigned Complaints
                </h2>

                
              </div>
            </div>

            {/* Right Section */}
            <div className="flex shrink-0 items-center gap-3">
              <button
                onClick={fetchComplaints}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                <RefreshCw size={16} />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <div className="hidden h-9 w-px bg-slate-200 sm:block" />

              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 py-2 pl-2 pr-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-sm font-bold text-white shadow-sm">
                  {firstName.charAt(0).toUpperCase()}
                </div>

                <div className="hidden min-w-0 sm:block">
                  <p className="max-w-32 truncate text-sm font-bold text-slate-800">
                    {user.name}
                  </p>
                  <p className="text-[11px] font-medium text-blue-600">
                    Faculty Account
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Assigned Complaints
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                View and manage complaints assigned to you.
              </p>
            </div>

            <button
              onClick={fetchComplaints}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </section>

          <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${item.color}`}>
                      <Icon size={21} />
                    </div>
                  </div>

                  <p className="mt-5 text-sm font-medium text-slate-500">
                    {item.title}
                  </p>
                  <h3 className="mt-1 text-3xl font-bold text-slate-900">
                    {item.value}
                  </h3>
                </div>
              );
            })}
          </section>

          <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Complaint Records
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Search and filter your assigned complaints.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search complaints..."
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
                    />
                  </div>

                  <div className="relative">
                    <Filter
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-blue-500 sm:w-44"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3 sm:px-6">
              <p className="text-xs font-medium text-slate-500">
                Showing {filteredComplaints.length} of {complaints.length}{" "}
                complaints
              </p>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                {complaints.length} Total
              </span>
            </div>

            {filteredComplaints.length === 0 ? (
              <div className="flex flex-col items-center px-5 py-14 text-center">
                <FileText size={40} className="text-slate-300" />
                <h3 className="mt-4 font-bold text-slate-800">
                  {complaints.length === 0
                    ? "No assigned complaints"
                    : "No matching complaints"}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-slate-500">
                  {complaints.length === 0
                    ? "New complaints assigned to you will appear here."
                    : "Try changing your search or status filter."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredComplaints.map((complaint) => (
                  <div
                    key={complaint._id}
                    className="p-5 transition hover:bg-slate-50 sm:p-6"
                  >
                    <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-slate-900">
                            {complaint.title}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                              complaint.status,
                            )}`}
                          >
                            {formatText(complaint.status)}
                          </span>
                        </div>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                          {complaint.description}
                        </p>

                        <div className="mt-4 grid grid-cols-1 gap-3 text-xs text-slate-500 sm:grid-cols-2 xl:grid-cols-3">
                          <span>
                            Category:{" "}
                            <strong className="capitalize text-slate-700">
                              {formatText(complaint.category)}
                            </strong>
                          </span>

                          <span>
                            Priority:{" "}
                            <strong className="capitalize text-slate-700">
                              {formatText(complaint.priority)}
                            </strong>
                          </span>

                          <span>
                            Student:{" "}
                            <strong className="text-slate-700">
                              {complaint.studentId?.name || "Student"}
                            </strong>
                          </span>

                          <span>
                            Department:{" "}
                            <strong className="text-slate-700">
                              {complaint.departmentId?.name || "N/A"}
                            </strong>
                          </span>

                          <span className="inline-flex items-center gap-1">
                            <CalendarDays size={14} />
                            Created:{" "}
                            <strong className="text-slate-700">
                              {complaint.createdAt
                                ? new Date(
                                    complaint.createdAt,
                                  ).toLocaleDateString("en-IN")
                                : "N/A"}
                            </strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2">
                        {complaint.status === "pending" && (
                          <button
                            onClick={() =>
                              updateStatus(complaint._id, "in_progress")
                            }
                            disabled={actionId === complaint._id}
                            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-50"
                          >
                            <PlayCircle size={15} />
                            {actionId === complaint._id
                              ? "Updating..."
                              : "Start Work"}
                          </button>
                        )}

                        {complaint.status === "in_progress" && (
                          <button
                            onClick={() =>
                              updateStatus(complaint._id, "resolved")
                            }
                            disabled={actionId === complaint._id}
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <CheckCircle size={15} />
                            {actionId === complaint._id
                              ? "Updating..."
                              : "Mark Resolved"}
                          </button>
                        )}

                        {complaint.status === "resolved" && (
                          <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                            <CheckCircle2 size={15} />
                            Completed
                          </span>
                        )}

                        {complaint.status === "rejected" && (
                          <span className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700">
                            <AlertCircle size={15} />
                            Rejected
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <footer className="py-8 text-center text-xs text-slate-400">
            © 2026 CampusCare AI. Faculty Portal.
          </footer>
        </div>
      </main>
    </div>
  );
}
