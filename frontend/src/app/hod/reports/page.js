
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
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Building2,
} from "lucide-react";
import api from "@/lib/api";

export default function HODReportsPage() {
  const router = useRouter();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [loading, setLoading] = useState(true);
  const [department, setDepartment] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [notices, setNotices] = useState([]);

  const fetchReports = async () => {
    try {
      setLoading(true);

      const meResponse = await api.get("/auth/me");
      const user = meResponse.data.user;

      if (user.role !== "hod") {
        router.replace("/");
        return;
      }

      const [complaintResponse, facultyResponse, noticeResponse] =
        await Promise.all([
          api.get("/complaints/hod/department"),
          api.get("/complaints/hod/faculty"),
          api.get("/notices/hod"),
        ]);

      setDepartment(
        complaintResponse.data.department ||
        facultyResponse.data.department ||
        noticeResponse.data.department
      );

      setComplaints(complaintResponse.data.complaints || []);
      setFaculty(facultyResponse.data.faculty || []);
      setNotices(noticeResponse.data.notices || []);
    } catch (error) {
      console.error("Reports error:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message || "Reports data load nahi ho paya.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const total = complaints.length;

  const resolved = complaints.filter(
    (item) => item.status === "resolved"
  ).length;

  const pending = complaints.filter(
    (item) => item.status === "pending"
  ).length;

  const inProgress = complaints.filter(
    (item) => item.status === "in_progress"
  ).length;

  const published = notices.filter(
    (item) => item.status === "published"
  ).length;

  const getPercentage = (value) =>
    total ? Math.round((value / total) * 100) : 0;

  const stats = [
    {
      title: "Total Complaints",
      value: total,
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pending Complaints",
      value: pending,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "In Progress",
      value: inProgress,
      icon: AlertCircle,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Resolved",
      value: resolved,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
  ];

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      router.replace("/");
    } catch (error) {
      console.error("Logout error:", error);
      router.replace("/");
    }
  };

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
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={23} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                CampusCare
              </h1>
              <p className="text-xs text-slate-500">HOD Portal</p>
            </div>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="text-slate-500 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Management
          </p>

          <nav className="space-y-2">
            <button
              onClick={() => router.push("/hod/dashboard")}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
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
              onClick={() => router.push("/hod/faculty")}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <Users size={19} />
              Faculty Management
            </button>

            <button
              onClick={() => router.push("/hod/notices")}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <Bell size={19} />
              Department Notices
            </button>

            <button
              className="flex w-full items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700"
            >
              <BarChart3 size={19} />
              Reports & Analytics
            </button>
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-100 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="text-slate-600 lg:hidden"
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                Reports & Analytics
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Department performance and statistics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchReports}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              H
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-8">
          <div className="mb-7 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-lg">
            <div className="flex items-center gap-2 text-indigo-100">
              <BarChart3 size={20} />
              <span className="text-sm font-medium">
                Department Analytics
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
              Reports & Performance
            </h1>

            <p className="mt-2 text-sm text-indigo-100">
              {department?.name || "Your Department"} department overview
            </p>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <RefreshCw className="animate-spin text-indigo-600" size={30} />
            </div>
          ) : (
            <>
              {/* Complaint Stats */}
              <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-500">
                            {stat.title}
                          </p>
                          <h3 className="mt-2 text-3xl font-bold text-slate-900">
                            {stat.value}
                          </h3>
                        </div>

                        <div className={`rounded-xl p-3 ${stat.color}`}>
                          <Icon size={23} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Department Overview */}
              <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                      <Users size={22} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Total Faculty</p>
                      <h3 className="text-2xl font-bold text-slate-900">
                        {faculty.length}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-green-50 p-3 text-green-600">
                      <Bell size={22} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Published Notices</p>
                      <h3 className="text-2xl font-bold text-slate-900">
                        {published}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                      <FileText size={22} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Total Notices</p>
                      <h3 className="text-2xl font-bold text-slate-900">
                        {notices.length}
                      </h3>
                    </div>
                  </div>
                </div>
              </div>

              {/* Complaint Status Report */}
              <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-slate-900">
                    Complaint Status Report
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Status-wise department complaint distribution
                  </p>
                </div>

                {[
                  {
                    label: "Pending",
                    value: pending,
                    color: "bg-amber-500",
                  },
                  {
                    label: "In Progress",
                    value: inProgress,
                    color: "bg-purple-500",
                  },
                  {
                    label: "Resolved",
                    value: resolved,
                    color: "bg-green-500",
                  },
                ].map((item) => (
                  <div key={item.label} className="mb-5 last:mb-0">
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-medium text-slate-700">
                        {item.label}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {item.value} ({getPercentage(item.value)}%)
                      </span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                        style={{
                          width: `${getPercentage(item.value)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}

                {total === 0 && (
                  <p className="mt-5 text-center text-sm text-slate-400">
                    Abhi department mein koi complaint available nahi hai.
                  </p>
                )}
              </div>

              {/* Department Information */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <Building2 size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Department Information
                    </h3>
                    <p className="text-sm text-slate-500">
                      Current department summary
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-500">
                      Department Name
                    </p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {department?.name || "Not available"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-500">
                      Department Code
                    </p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {department?.code || "Not available"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-500">
                      Total Faculty
                    </p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {faculty.length}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-500">
                      Complaint Resolution Rate
                    </p>
                    <p className="mt-1 font-semibold text-green-600">
                      {getPercentage(resolved)}%
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
