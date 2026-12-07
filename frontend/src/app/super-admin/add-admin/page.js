
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Swal from "sweetalert2";

import {
  GraduationCap,
  LayoutDashboard,
  Building2,
  Users,
  PlusCircle,
  LogOut,
  Menu,
  X,
  Save,
  ArrowLeft,
  ShieldCheck,
  UserPlus,
  Eye,
  EyeOff,
} from "lucide-react";

import api from "@/lib/api";

const initialForm = {
  name: "",
  email: "",
  password: "",
  collegeId: "",
};

export default function AddAdminPage() {
  const router = useRouter();
  const pathname = usePathname();

  const [admin, setAdmin] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const response = await api.get("/auth/me");
        const user = response.data.user;

        if (user?.role !== "platform_super_admin") {
          await Swal.fire(
            "Access Denied",
            "Only Platform Super Admin can access this page.",
            "error"
          );

          router.replace("/dashboard");
          return;
        }

        setAdmin(user);
        await fetchColleges();
      } catch (error) {
        console.error("Admin verification error:", error);
        router.replace("/");
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, []);

  const fetchColleges = async () => {
    try {
      const response = await api.get("/colleges");
      setColleges(response.data.colleges || []);
    } catch (error) {
      console.error("Fetch colleges error:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to load colleges.",
        "error"
      );
    }
  };

  const getNavClass = (route) => {
    const isActive =
      route === "/super-admin"
        ? pathname === "/super-admin"
        : pathname === route || pathname.startsWith(`${route}/`);

    return `mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
      isActive
        ? "bg-indigo-50 font-semibold text-indigo-700"
        : "font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800"
    }`;
  };

  const navigateTo = (route) => {
    setMobileMenu(false);
    router.push(route);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.collegeId
    ) {
      Swal.fire("Required", "Please fill all fields.", "warning");
      return;
    }

    if (form.password.length < 8) {
      Swal.fire(
        "Weak Password",
        "Password must contain at least 8 characters.",
        "warning"
      );
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/admins", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        collegeId: form.collegeId,
      });

      await Swal.fire(
        "Success!",
        "College Admin created successfully.",
        "success"
      );

      router.push("/super-admin/admins");
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to create admin.",
        "error"
      );
    } finally {
      setSubmitting(false);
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
      Swal.fire(
        "Logout Failed",
        error.response?.data?.message || "Please try again.",
        "error"
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-slate-500">
          Loading...
        </p>
      </div>
    );
  }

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
              <h1 className="font-bold text-slate-900">
                CampusCare AI
              </h1>
              <p className="text-xs text-slate-400">
                Super Admin Portal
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

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Management
          </p>

          <button
            onClick={() => navigateTo("/super-admin")}
            className={getNavClass("/super-admin")}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            onClick={() => navigateTo("/super-admin/add-college")}
            className={getNavClass("/super-admin/add-college")}
          >
            <PlusCircle size={19} />
            Add College
          </button>

          <button
            onClick={() => navigateTo("/super-admin/colleges")}
            className={getNavClass("/super-admin/colleges")}
          >
            <Building2 size={19} />
            Colleges
          </button>

          {/* Admin Management */}
          <div className="mb-3 mt-7 px-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Admin Management
            </p>
          </div>

          <button
            onClick={() => navigateTo("/super-admin/add-admin")}
            className={getNavClass("/super-admin/add-admin")}
          >
            <PlusCircle size={19} />
            Add Admin
          </button>

          <button
            onClick={() => navigateTo("/super-admin/admins")}
            className={getNavClass("/super-admin/admins")}
          >
            <Users size={19} />
            Admins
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

      {/* Main Area */}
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
                Add College Admin
              </h2>

              <p className="hidden text-xs text-slate-400 sm:block">
                Create and assign a college administrator
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigateTo("/super-admin/admins")}
              className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <ArrowLeft size={17} />
              <span className="hidden sm:inline">Back</span>
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              {admin?.name?.charAt(0)?.toUpperCase() || "S"}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto max-w-7xl p-5 sm:p-8">

          {/* Welcome Banner */}
          <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-indigo-100">
                  Admin Management
                </p>

                <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                  Create New Admin
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
                  Add a college administrator and assign them to a
                  registered college in CampusCare AI.
                </p>
              </div>

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
                <UserPlus size={36} />
              </div>
            </div>
          </section>

          {/* Form */}
          <div className="mx-auto max-w-7xl">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="mb-7 flex items-center gap-3 border-b border-slate-100 pb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <ShieldCheck size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Admin Information
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Enter the administrator account details
                  </p>
                </div>
              </div>

              <div className="space-y-5">

                {/* Name */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter admin full name"
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="admin@example.com"
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                {/* Password */}
<div>
  <label className="mb-2 block text-sm font-semibold text-slate-700">
    Password
  </label>

  <div className="relative">
    <input
      type={showPassword ? "text" : "password"}
      name="password"
      value={form.password}
      onChange={handleChange}
      placeholder="Minimum 8 characters"
      minLength={8}
      required
      className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-12 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
    />

    <button
      type="button"
      onClick={() => setShowPassword((previous) => !previous)}
      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
      aria-label={showPassword ? "Hide password" : "Show password"}
    >
      {showPassword ? (
        <EyeOff size={19} />
      ) : (
        <Eye size={19} />
      )}
    </button>
  </div>

  <p className="mt-2 text-xs text-slate-400">
    Password must contain at least 8 characters.
  </p>
</div>

                {/* College */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Select College
                  </label>

                  <select
                    name="collegeId"
                    value={form.collegeId}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="">Choose a college</option>

                    {colleges.map((college) => (
                      <option key={college._id} value={college._id}>
                        {college.name} ({college.code})
                      </option>
                    ))}
                  </select>

                  {colleges.length === 0 && (
                    <p className="mt-2 text-xs text-red-500">
                      No colleges available. Please create a college first.
                    </p>
                  )}
                </div>
              </div>

              {/* Buttons */}
              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => navigateTo("/super-admin/admins")}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || colleges.length === 0}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={18} />
                  {submitting ? "Creating..." : "Create Admin"}
                </button>
              </div>
            </form>
          </div>

          {/* Footer */}
          <footer className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
            <p>© 2026 CampusCare AI. All rights reserved.</p>
            <p>Platform Super Administration</p>
          </footer>

        </main>
      </div>
    </div>
  );
}
