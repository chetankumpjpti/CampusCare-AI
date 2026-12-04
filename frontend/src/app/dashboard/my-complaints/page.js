"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  GraduationCap,
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  ArrowLeft,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Eye,
  FileText,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import { complaintService } from "@/services/complaintService";

export default function MyComplaints() {
  const router = useRouter();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      setLoading(true);

      const response = await complaintService.getMyComplaints();

      setComplaints(response.complaints || []);
    } catch (error) {
      console.error("Fetch complaints error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to Load Complaints",
        text:
          error.response?.data?.message ||
          "Something went wrong while loading your complaints.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-200";

      case "in_progress":
        return "bg-blue-50 text-blue-700 border-blue-200";

      case "resolved":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";

      case "rejected":
        return "bg-red-50 text-red-700 border-red-200";

      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <Clock size={14} />;

      case "in_progress":
        return <RefreshCw size={14} />;

      case "resolved":
        return <CheckCircle2 size={14} />;

      case "rejected":
        return <XCircle size={14} />;

      default:
        return <AlertCircle size={14} />;
    }
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .replace("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const formatCategory = (category) => {
    if (!category) return "Other";

    return category.charAt(0).toUpperCase() + category.slice(1);
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const filteredComplaints = complaints.filter((complaint) => {
    const matchesSearch =
      complaint.title?.toLowerCase().includes(search.toLowerCase()) ||
      complaint.category?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || complaint.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalComplaints = complaints.length;
  const pendingCount = complaints.filter(
    (item) => item.status === "pending"
  ).length;
  const inProgressCount = complaints.filter(
    (item) => item.status === "in_progress"
  ).length;
  const resolvedCount = complaints.filter(
    (item) => item.status === "resolved"
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={25} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-900">
                CampusCare AI
              </h1>
              <p className="text-xs text-slate-500">Student Portal</p>
            </div>
          </div>

          <button
            onClick={() => router.push("/dashboard")}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
              <ClipboardList size={14} />
              Student Support
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              My Complaints
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Track and manage all your submitted campus complaints.
            </p>
          </div>

          <button
            onClick={() => router.push("/dashboard/submit-complaint")}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700"
          >
            <PlusCircle size={18} />
            Submit New Complaint
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Complaints",
              value: totalComplaints,
              icon: <FileText size={21} />,
              color: "bg-indigo-50 text-indigo-600",
            },
            {
              label: "Pending",
              value: pendingCount,
              icon: <Clock size={21} />,
              color: "bg-amber-50 text-amber-600",
            },
            {
              label: "In Progress",
              value: inProgressCount,
              icon: <RefreshCw size={21} />,
              color: "bg-blue-50 text-blue-600",
            },
            {
              label: "Resolved",
              value: resolvedCount,
              icon: <CheckCircle2 size={21} />,
              color: "bg-emerald-50 text-emerald-600",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>

                  <h3 className="mt-2 text-3xl font-bold text-slate-900">
                    {loading ? "—" : stat.value}
                  </h3>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                >
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Complaints Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Complaint History
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                All your submitted complaints in one place.
              </p>
            </div>

            <button
              onClick={fetchComplaints}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:px-6">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search complaints..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            <div className="relative sm:w-52">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm text-slate-700 outline-none focus:border-indigo-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading your complaints...
              </p>
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="px-5 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ClipboardList size={30} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-800">
                {complaints.length === 0
                  ? "No Complaints Yet"
                  : "No Matching Complaints"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {complaints.length === 0
                  ? "You haven't submitted any complaints yet. Submit your first complaint to get started."
                  : "Try changing your search or status filter."}
              </p>

              {complaints.length === 0 && (
                <button
                  onClick={() =>
                    router.push("/dashboard/submit-complaint")
                  }
                  className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Submit Your First Complaint
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Complaint
                      </th>

                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Category
                      </th>

                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Submitted On
                      </th>

                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Status
                      </th>

                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredComplaints.map((complaint) => (
                      <tr
                        key={complaint._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-5">
                          <p className="font-semibold text-slate-800">
                            {complaint.title}
                          </p>

                          <p className="mt-1 max-w-xs truncate text-xs text-slate-400">
                            {complaint.description}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                            {formatCategory(complaint.category)}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2 text-sm text-slate-500">
                            <CalendarDays size={15} />
                            {formatDate(complaint.createdAt)}
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                              complaint.status
                            )}`}
                          >
                            {getStatusIcon(complaint.status)}
                            {formatStatus(complaint.status)}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <button
                            onClick={() =>
                              router.push(
                                `/dashboard/my-complaints/${complaint._id}`
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-indigo-100 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                          >
                            <Eye size={15} />
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 p-4 md:hidden">
                {filteredComplaints.map((complaint) => (
                  <div
                    key={complaint._id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-semibold text-slate-800">
                          {complaint.title}
                        </h4>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatCategory(complaint.category)}
                        </p>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold ${getStatusStyle(
                          complaint.status
                        )}`}
                      >
                        {getStatusIcon(complaint.status)}
                        {formatStatus(complaint.status)}
                      </span>
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm text-slate-500">
                      {complaint.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-xs text-slate-400">
                        {formatDate(complaint.createdAt)}
                      </span>

                      <button
                        onClick={() =>
                          router.push(
                            `/dashboard/my-complaints/${complaint._id}`
                          )
                        }
                        className="flex items-center gap-1 text-xs font-semibold text-indigo-600"
                      >
                        <Eye size={14} />
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {!loading && filteredComplaints.length > 0 && (
            <div className="border-t border-slate-100 px-6 py-4">
              <p className="text-xs text-slate-500">
                Showing {filteredComplaints.length} of {totalComplaints} complaints
              </p>
            </div>
          )}
        </section>

        <div className="mt-6 text-center text-xs text-slate-400">
          CampusCare AI · Student Complaint Management
        </div>
      </main>
    </div>
  );
}