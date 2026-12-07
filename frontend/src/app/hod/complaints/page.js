
"use client";

import { useEffect, useMemo, useState } from "react";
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
  Eye,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Building2,
  CalendarDays,
} from "lucide-react";

import api from "@/lib/api";

export default function HODComplaintsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [department, setDepartment] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  useEffect(() => {
    verifyHOD();
  }, []);

  const verifyHOD = async () => {
    try {
      const response = await api.get("/auth/me");
      const currentUser = response.data.user;

      if (currentUser.role !== "hod") {
        router.replace("/");
        return;
      }

      setUser(currentUser);
      await fetchComplaints();
    } catch (error) {
      console.error("HOD authentication error:", error);
      router.replace("/");
    }
  };

  const fetchComplaints = async () => {
    try {
      setLoading(true);

      const response = await api.get("/complaints/hod/department");

      setDepartment(response.data.department || null);
      setComplaints(response.data.complaints || []);
    } catch (error) {
      console.error("Complaints loading error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to Load Complaints",
        text:
          error.response?.data?.message ||
          "Something went wrong while loading complaints.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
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
      await api.post("/auth/logout");
      router.replace("/");
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Logout Failed",
        text: error.response?.data?.message || "Please try again.",
      });
    }
  };

  const formatText = (value) => {
    if (!value) return "N/A";

    return String(value)
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "pending":
        return "bg-amber-50 text-amber-700";
      case "in_progress":
        return "bg-blue-50 text-blue-700";
      case "resolved":
        return "bg-emerald-50 text-emerald-700";
      case "rejected":
        return "bg-red-50 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "urgent":
        return "bg-red-50 text-red-700";
      case "high":
        return "bg-orange-50 text-orange-700";
      case "medium":
        return "bg-amber-50 text-amber-700";
      case "low":
        return "bg-emerald-50 text-emerald-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        !searchText ||
        complaint.title?.toLowerCase().includes(searchText) ||
        complaint.description?.toLowerCase().includes(searchText) ||
        complaint.studentId?.name?.toLowerCase().includes(searchText) ||
        complaint.category?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || complaint.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" || complaint.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [complaints, search, statusFilter, priorityFilter]);

  const firstName = user?.name?.split(" ")[0] || "HOD";

  const stats = [
    {
      title: "Total Complaints",
      value: complaints.length,
      icon: ClipboardList,
      color: "bg-indigo-50 text-indigo-600",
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
      icon: RefreshCw,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Resolved",
      value: complaints.filter((c) => c.status === "resolved").length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  if (!user && loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading complaints...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Mobile Overlay */}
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
              <h1 className="font-bold text-slate-900">CampusCare AI</h1>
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
            onClick={() => router.push("/hod/dashboard")}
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
            className="mb-2 flex w-full items-center gap-3 whitespace-nowrap rounded-xl bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700"
          >
            <ClipboardList size={19} className="shrink-0" />
            Department Complaints
          </button>

          <button
            onClick={() => router.push("/hod/faculty")}
            className="mb-2 flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50"
          >
            <Users size={19} className="shrink-0" />
            Faculty Management
          </button>

          <button
            onClick={() => router.push("/hod/notices")}
            className="mb-2 flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50"
          >
            <Bell size={19} className="shrink-0" />
            Department Notices
          </button>

          <button
            onClick={() => router.push("/hod/reports")}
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
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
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
                Department Complaints
              </h2>
              <p className="hidden text-xs text-slate-400 sm:block">
                Manage and monitor department complaints
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchComplaints}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
              title="Refresh complaints"
            >
              <RefreshCw size={18} />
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
              HOD Complaint Management
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Department Complaints
            </h1>

            <p className="mt-2 text-sm text-indigo-100">
              View, search and monitor complaints submitted by students
              in your department.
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
            <div className="mb-4">
              <h3 className="font-bold text-slate-900">
                All Department Complaints
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Search and filter complaints
              </p>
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
                  placeholder="Search complaints..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="rejected">Rejected</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </section>

          {/* Complaints Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="font-bold text-slate-900">
                  Complaint Records
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Showing {filteredComplaints.length} of {complaints.length} complaints
                </p>
              </div>

              <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">
                {filteredComplaints.length} Records
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    <th className="whitespace-nowrap px-6 py-4">Complaint</th>
                    <th className="whitespace-nowrap px-6 py-4">Student</th>
                    <th className="whitespace-nowrap px-6 py-4">Priority</th>
                    <th className="whitespace-nowrap px-6 py-4">Date</th>
                    <th className="whitespace-nowrap px-6 py-4">Status</th>
                    <th className="whitespace-nowrap px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="py-14 text-center text-sm text-slate-400">
                        Loading complaints...
                      </td>
                    </tr>
                  ) : filteredComplaints.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-14 text-center">
                        <FileText size={35} className="mx-auto mb-3 text-slate-300" />
                        <p className="font-semibold text-slate-600">
                          No complaints found
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Try changing your search or filters.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredComplaints.map((complaint) => (
                      <tr
                        key={complaint._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-5">
                          <p className="max-w-xs truncate text-sm font-semibold text-slate-800">
                            {complaint.title || "Untitled Complaint"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {formatText(complaint.category)}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-600">
                          {complaint.studentId?.name || "Student"}
                        </td>

                        <td className="px-6 py-5">
                          <span className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold ${getPriorityStyle(complaint.priority)}`}>
                            {formatText(complaint.priority)}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
                          {complaint.createdAt
                            ? new Date(complaint.createdAt).toLocaleDateString("en-IN")
                            : "N/A"}
                        </td>

                        <td className="px-6 py-5">
                          <span className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold ${getStatusStyle(complaint.status)}`}>
                            {formatText(complaint.status)}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <button
                            onClick={() => setSelectedComplaint(complaint)}
                            className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
            <p>© 2026 CampusCare AI. All rights reserved.</p>
            <p>Smart Campus Management Platform</p>
          </footer>
        </main>
      </div>

      {/* Complaint Details Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Complaint Details
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Complete complaint information
                </p>
              </div>

              <button
                onClick={() => setSelectedComplaint(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Complaint Title
                </p>
                <h4 className="mt-2 text-lg font-bold text-slate-900">
                  {selectedComplaint.title || "Untitled Complaint"}
                </h4>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Student</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedComplaint.studentId?.name || "Student"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Category</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {formatText(selectedComplaint.category)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Status</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {formatText(selectedComplaint.status)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Priority</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {formatText(selectedComplaint.priority)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
                  <p className="text-xs text-slate-400">Submitted On</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedComplaint.createdAt
                      ? new Date(selectedComplaint.createdAt).toLocaleString("en-IN")
                      : "N/A"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Description
                </p>
                <p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                  {selectedComplaint.description || "No description provided."}
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 p-5">
              <button
                onClick={() => setSelectedComplaint(null)}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
