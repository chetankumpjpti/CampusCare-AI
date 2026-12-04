
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  GraduationCap,
  LayoutDashboard,
  ClipboardList,
  Users,
  Search,
  LogOut,
  Menu,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Mail,
  CalendarDays,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  UserX,
  Filter,
  Download,
  Eye,
} from "lucide-react";

import api from "@/lib/api";
import { studentService } from "@/services/studentService";
import { departmentService } from "@/services/departmentService";

export default function AdminStudentsPage() {
  const router = useRouter();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [departmentFilter, setDepartmentFilter] = useState("");
  const [departments, setDepartments] = useState([]);

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    totalStudents: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10,
  });

  // Verify Admin
  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const response = await api.get("/auth/me");
        const user = response.data.user;

        if (user.role !== "college_admin") {
          await Swal.fire({
            icon: "error",
            title: "Access Denied",
            text: "Only college administrators can access this page.",
            confirmButtonColor: "#4f46e5",
          });

          router.replace("/dashboard");
        }
      } catch (error) {
        console.error("Admin verification error:", error);
        router.replace("/");
      }
    };

    verifyAdmin();
  }, [router]);

  // Fetch Departments
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await departmentService.getAllDepartments();
        setDepartments(response.departments || []);
      } catch (error) {
        console.error("Departments loading error:", error);
      }
    };

    fetchDepartments();
  }, []);

  // Search Debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch Students
  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);

      const response = await studentService.getAllStudents({
        page,
        limit: 10,
        search: search || undefined,
        status: statusFilter || undefined,
        department: departmentFilter || undefined,
      });

      setStudents(response.students || []);

      setPagination(
        response.pagination || {
          totalStudents: 0,
          totalPages: 1,
          currentPage: 1,
          limit: 10,
        }
      );
    } catch (error) {
      console.error("Students loading error:", error);

      if (error.response?.status === 401) {
        router.replace("/");
        return;
      }

      if (error.response?.status === 403) {
        Swal.fire({
          icon: "error",
          title: "Access Denied",
          text: "You are not authorized to view students.",
          confirmButtonColor: "#4f46e5",
        });

        router.replace("/dashboard");
        return;
      }

      Swal.fire({
        icon: "error",
        title: "Unable to Load Students",
        text:
          error.response?.data?.message ||
          "Something went wrong while loading students.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, departmentFilter, router]);

  // Fetch Whenever Filters or Page Change
  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Logout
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

  // Format Date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Student Initials
  const getInitials = (name) => {
    if (!name) return "ST";

    return name
      .trim()
      .split(" ")
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  // Status Styles
  const getStatusStyle = (status) => {
    switch (status) {
      case "active":
        return "bg-emerald-50 text-emerald-700";

      case "inactive":
        return "bg-amber-50 text-amber-700";

      case "suspended":
        return "bg-red-50 text-red-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  // Format Status
  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Open Student Profile
  const handleViewStudent = (studentId) => {
    router.push(`/admin/students/${studentId}`);
  };

  // Clear All Filters
  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatusFilter("");
    setDepartmentFilter("");
    setPage(1);
  };

  // Export Current Page Students
  const exportStudents = () => {
    if (students.length === 0) {
      Swal.fire({
        icon: "info",
        title: "No Students",
        text: "There are no student records to export.",
      });
      return;
    }

    const headers = [
      "Name",
      "Email",
      "Department",
      "Status",
      "Email Verified",
      "Registration Date",
    ];

    const rows = students.map((student) => [
      student.name,
      student.email,
      student.departmentId?.name || "Not Assigned",
      student.status,
      student.isEmailVerified ? "Yes" : "No",
      formatDate(student.createdAt),
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "campuscare-students.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // Statistics
  const activeStudents = students.filter(
    (student) => student.status === "active"
  ).length;

  const inactiveStudents = students.filter(
    (student) => student.status === "inactive"
  ).length;

  const verifiedStudents = students.filter(
    (student) => student.isEmailVerified
  ).length;

  const statCards = [
    {
      title: "Total Students",
      value: pagination.totalStudents,
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Active Students",
      value: activeStudents,
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Inactive Students",
      value: inactiveStudents,
      icon: UserX,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Verified Students",
      value: verifiedStudents,
      icon: ShieldCheck,
      color: "bg-blue-50 text-blue-600",
    },
  ];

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
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={24} />
            </div>

            <div>
              <h1 className="font-bold text-slate-900">CampusCare AI</h1>
              <p className="text-xs text-slate-400">Admin Portal</p>
            </div>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="text-slate-500 lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Management
          </p>

          <button
            onClick={() => router.push("/admin")}
            className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50"
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            onClick={() => router.push("/admin/complaints")}
            className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50"
          >
            <ClipboardList size={19} />
            Complaints
          </button>

          <button className="flex w-full items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700">
            <Users size={19} />
            Students
          </button>
        </div>

        {/* Logout */}
        <div className="border-t border-slate-100 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Topbar */}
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
                Student Management
              </h2>

              <p className="hidden text-xs text-slate-400 sm:block">
                Manage and monitor registered students
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchStudents}
              disabled={loading}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              A
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-5 sm:p-8">
          {/* Page Heading */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                All Students
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                View and manage student information in your college.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={clearFilters}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <Filter size={17} />
                Clear Filters
              </button>

              <button
                onClick={exportStudents}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <Download size={17} />
                Export CSV
              </button>
            </div>
          </div>

          {/* Statistics */}
          <div className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
            {statCards.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}
                  >
                    <Icon size={20} />
                  </div>

                  <h3 className="mt-4 text-2xl font-bold text-slate-900">
                    {item.value}
                  </h3>

                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {item.title}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Students Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Search and Filters */}
            <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="font-bold text-slate-900">Student Records</h3>

                <p className="mt-1 text-xs text-slate-400">
                  {pagination.totalStudents} total students
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {/* Search */}
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    placeholder="Search name or email..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-indigo-400"
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>

                {/* Department Filter */}
                <select
                  value={departmentFilter}
                  onChange={(e) => {
                    setDepartmentFilter(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-indigo-400"
                >
                  <option value="">All Departments</option>

                  {departments.map((department) => (
                    <option key={department._id} value={department._id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-4">Student</th>
                    <th className="px-6 py-4">Department</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Email Verification</th>
                    <th className="px-6 py-4">Joined Date</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="py-16 text-center">
                        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

                        <p className="mt-3 text-sm text-slate-400">
                          Loading students...
                        </p>
                      </td>
                    </tr>
                  ) : students.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="py-16 text-center text-sm text-slate-400"
                      >
                        No students found.
                      </td>
                    </tr>
                  ) : (
                    students.map((student) => (
                      <tr
                        key={student._id}
                        className="transition hover:bg-slate-50"
                      >
                        {/* Student */}
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                              {getInitials(student.name)}
                            </div>

                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800">
                                {student.name}
                              </p>

                              <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                                <Mail size={12} />
                                {student.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Department */}
                        <td className="px-6 py-5">
                          <p className="text-sm font-medium text-slate-700">
                            {student.departmentId?.name || "Not Assigned"}
                          </p>

                          {student.departmentId?.code && (
                            <p className="mt-1 text-xs text-slate-400">
                              {student.departmentId.code}
                            </p>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                              student.status
                            )}`}
                          >
                            {formatStatus(student.status)}
                          </span>
                        </td>

                        {/* Email Verification */}
                        <td className="px-6 py-5">
                          {student.isEmailVerified ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                              <ShieldCheck size={16} />
                              Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                              <ShieldAlert size={16} />
                              Not Verified
                            </span>
                          )}
                        </td>

                        {/* Registration Date */}
                        <td className="whitespace-nowrap px-6 py-5">
                          <span className="flex items-center gap-2 text-sm text-slate-500">
                            <CalendarDays size={15} />
                            {formatDate(student.createdAt)}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-5">
                          <button
                            onClick={() => handleViewStudent(student._id)}
                            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                          >
                            <Eye size={15} />
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Student Cards */}
            <div className="space-y-4 p-4 md:hidden">
              {loading ? (
                <p className="py-10 text-center text-sm text-slate-400">
                  Loading students...
                </p>
              ) : students.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">
                  No students found.
                </p>
              ) : (
                students.map((student) => (
                  <div
                    key={student._id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                        {getInitials(student.name)}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-800">
                          {student.name}
                        </h3>

                        <p className="mt-1 truncate text-xs text-slate-400">
                          {student.email}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-xs text-slate-400">Department</p>

                        <p className="mt-1 text-sm font-semibold text-slate-700">
                          {student.departmentId?.name || "Not Assigned"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">Account Status</p>

                        <span
                          className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${getStatusStyle(
                            student.status
                          )}`}
                        >
                          {formatStatus(student.status)}
                        </span>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Email Verification
                        </p>

                        <p
                          className={`mt-1 text-xs font-semibold ${
                            student.isEmailVerified
                              ? "text-emerald-600"
                              : "text-amber-600"
                          }`}
                        >
                          {student.isEmailVerified
                            ? "Verified"
                            : "Not Verified"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Registration Date
                        </p>

                        <p className="mt-1 text-sm font-medium text-slate-700">
                          {formatDate(student.createdAt)}
                        </p>
                      </div>
                    </div>

                    {/* Mobile View Details Button */}
                    <button
                      onClick={() => handleViewStudent(student._id)}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      <Eye size={16} />
                      View Student Profile
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row">
              <p className="text-xs text-slate-400">
                Showing {students.length} of {pagination.totalStudents} students
                <span className="ml-2">
                  (Page {pagination.currentPage || page} of{" "}
                  {pagination.totalPages || 1})
                </span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((prev) => prev - 1)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <button
                  disabled={page >= (pagination.totalPages || 1) || loading}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </section>

          {/* Footer Note */}
          <p className="mt-5 text-center text-xs text-slate-400">
            CampusCare AI · Student Management System
          </p>
        </main>
      </div>
    </div>
  );
}
