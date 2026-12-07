
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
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
} from "lucide-react";

import api from "@/lib/api";

const emptyForm = {
  name: "",
  code: "",
  email: "",
  phone: "",
  address: "",
};

export default function AddCollegePage() {
  const router = useRouter();
  const pathname = usePathname();

  const [admin, setAdmin] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const response = await api.get("/auth/me");
        const user = response.data.user;

        if (user?.role !== "platform_super_admin") {
          router.replace("/dashboard");
          return;
        }

        setAdmin(user);
      } catch (error) {
        console.error("Admin verification error:", error);
        router.replace("/");
      }
    };

    verifyAdmin();
  }, [router]);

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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    try {
      setSaving(true);

      await api.post("/colleges", form);

      await Swal.fire({
        icon: "success",
        title: "College Registered!",
        text: "College has been successfully registered.",
        confirmButtonColor: "#4f46e5",
      });

      setForm(emptyForm);
      router.push("/super-admin/colleges");
    } catch (error) {
      console.error("College registration error:", error);

      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text:
          error.response?.data?.message ||
          "Unable to register college. Please try again.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setSaving(false);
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

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50";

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
            onClick={() => setMobileMenu(false)}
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
                Add College
              </h2>

              <p className="hidden text-xs text-slate-400 sm:block">
                Register a new college on CampusCare AI
              </p>
            </div>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
            {admin?.name?.charAt(0)?.toUpperCase() || "S"}
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto max-w-7xl p-5 sm:p-8">

          {/* Back Button */}
          <button
            onClick={() => navigateTo("/super-admin")}
            className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          {/* Form Card */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* Form Header */}
            <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-600 to-violet-500 px-6 py-7 text-white sm:px-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                  <Building2 size={25} />
                </div>

                <div>
                  <h1 className="text-xl font-bold">
                    Register New College
                  </h1>

                  <p className="mt-1 text-sm text-indigo-100">
                    Enter the college details below
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    College Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter college name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    College Code *
                  </label>

                  <input
                    type="text"
                    name="code"
                    value={form.code}
                    onChange={handleChange}
                    placeholder="Enter unique college code"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    Email Address *
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="college@example.com"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">
                    College Address
                  </label>

                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter complete college address"
                    rows={4}
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => navigateTo("/super-admin")}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={18} />
                  {saving ? "Registering..." : "Register College"}
                </button>
              </div>
            </form>
          </section>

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
