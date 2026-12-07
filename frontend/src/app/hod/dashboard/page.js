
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
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  CalendarDays,
  Building2,
  FileText,
  Bell,
  BarChart3,
} from "lucide-react";

import api from "@/lib/api";

export default function HODDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [department, setDepartment] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    verifyHOD();
  }, []);

  const verifyHOD = async () => {
    try {
      const response = await api.get("/auth/me");
      const currentUser = response.data.user;

      if (currentUser.role !== "hod") {
        await Swal.fire({
          icon: "error",
          title: "Access Denied",
          text: "Only HOD can access this dashboard.",
          confirmButtonColor: "#4f46e5",
        });

        router.replace("/");
        return;
      }

      setUser(currentUser);
      await fetchDashboardData();
    } catch (error) {
      console.error("HOD authentication error:", error);
      router.replace("/");
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const response = await api.get("/complaints/hod/department");

      setDepartment(response.data.department || null);
      setComplaints(response.data.complaints || []);
    } catch (error) {
      console.error("HOD dashboard error:", error);

      Swal.fire({
        icon: "error",
        title: "Dashboard Loading Failed",
        text:
          error.response?.data?.message ||
          "Unable to load department information.",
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

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .replace("_", " ")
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

  const statCards = [
    {
      title: "Total Complaints",
      value: complaints.length,
      icon: ClipboardList,
      color: "bg-indigo-50 text-indigo-600",
      description: "Department complaints",
    },
    {
      title: "Pending",
      value: complaints.filter((c) => c.status === "pending").length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      description: "Waiting for review",
    },
    {
      title: "In Progress",
      value: complaints.filter((c) => c.status === "in_progress").length,
      icon: RefreshCw,
      color: "bg-blue-50 text-blue-600",
      description: "Currently being handled",
    },
    {
      title: "Resolved",
      value: complaints.filter((c) => c.status === "resolved").length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      description: "Successfully resolved",
    },
    {
      title: "Urgent",
      value: complaints.filter((c) => c.priority === "urgent").length,
      icon: AlertCircle,
      color: "bg-red-50 text-red-600",
      description: "Needs immediate attention",
    },
  ];

  if (loading && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading HOD Dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const firstName = user.name?.split(" ")[0] || "HOD";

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
              <h1 className="font-bold text-slate-900">
                CampusCare AI
              </h1>
              <p className="text-xs text-slate-400">
                HOD Portal
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="text-slate-500 lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        {/* Sidebar Menu */}
        <div className="flex-1 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Management
          </p>

          <button
            onClick={() => {
              router.push("/hod/dashboard");
              setMobileMenu(false);
            }}
            className="mb-2 flex w-full items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700"
          >
            <LayoutDashboard size={19} />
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
            className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50"
          >
            <Users size={19} />
            Faculty Management
          </button>

          <button
            onClick={() => {
              router.push("/hod/notices");
              setMobileMenu(false);
            }}
            className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50"
          >
            <Bell size={19} />
            Department Notices
          </button>

          <button
            onClick={() => {
              router.push("/hod/reports");
              setMobileMenu(false);
            }}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50"
          >
            <BarChart3 size={19} />
            Reports & Analytics
          </button>
        </div>

        {/* Logout */}
        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {user.name}
              </p>
              <p className="text-xs text-slate-400">
                HOD Account
              </p>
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

        {/* Header - Same as Admin */}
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
                HOD Dashboard
              </h2>
              <p className="hidden text-xs text-slate-400 sm:block">
                Department overview and management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchDashboardData}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
              title="Refresh dashboard"
            >
              <RefreshCw size={18} />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              {firstName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="mx-auto max-w-7xl p-5 sm:p-8">

          {/* Welcome Section */}
          <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-indigo-100">
                  Head of Department Portal
                </p>

                <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                  Welcome Back, {firstName}!
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
                  Monitor department complaints, track resolution progress,
                  and manage faculty activities from one place.
                </p>
              </div>

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
                <GraduationCap size={36} />
              </div>
            </div>
          </section>

          {/* Department Information */}
          <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Building2 size={23} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Your Department
                </p>

                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  {department?.name || "Department not available"}
                </h2>

                <p className="text-xs text-slate-500">
                  Department Code: {department?.code || "N/A"}
                </p>
              </div>
            </div>
          </section>

          {/* Page Heading */}
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Department Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Here's what's happening in your department.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <CalendarDays size={16} />

              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>
          </div>

          {/* Statistics */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {statCards.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                      <Icon size={21} />
                    </div>

                    <TrendingUp size={17} className="text-slate-300" />
                  </div>

                  <h3 className="mt-5 text-3xl font-bold text-slate-900">
                    {loading ? "—" : item.value}
                  </h3>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {item.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Recent Complaints */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-bold text-slate-900">
                  Recent Department Complaints
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Latest complaints submitted in your department
                </p>
              </div>

              <button
                onClick={() => router.push("/hod/complaints")}
                className="flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
              >
                View All
                <ClipboardList size={16} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-4">Complaint</th>
                    <th className="px-6 py-4">Student</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan="4" className="py-12 text-center">
                        Loading complaints...
                      </td>
                    </tr>
                  ) : complaints.length === 0 ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="py-12 text-center text-sm text-slate-400"
                      >
                        <FileText size={32} className="mx-auto mb-3 text-slate-300" />
                        No department complaints submitted yet.
                      </td>
                    </tr>
                  ) : (
                    complaints.slice(0, 5).map((complaint) => (
                      <tr
                        key={complaint._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-5">
                          <p className="max-w-xs truncate text-sm font-semibold text-slate-800">
                            {complaint.title}
                          </p>

                          <p className="mt-1 text-xs capitalize text-slate-400">
                            {complaint.category}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="text-sm font-medium text-slate-700">
                            {complaint.studentId?.name || "Student"}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
                          {complaint.createdAt
                            ? new Date(complaint.createdAt).toLocaleDateString("en-IN")
                            : "N/A"}
                        </td>

                        <td className="px-6 py-5">
                          <span className={`inline-flex whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold ${getStatusStyle(complaint.status)}`}>
                            {formatStatus(complaint.status)}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
            <p>© 2026 CampusCare AI. All rights reserved.</p>
            <p>Smart Campus Management Platform</p>
          </footer>
        </main>
      </div>
    </div>
  );
}
