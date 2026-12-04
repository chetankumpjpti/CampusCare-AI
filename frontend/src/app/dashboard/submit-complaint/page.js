"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  ArrowLeft,
  Send,
  MessageSquare,
  FileText,
  Tag,
  AlertCircle,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";

import { complaintService } from "@/services/complaintService";

export default function SubmitComplaint() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);

  const categories = [
    { value: "classroom", label: "Classroom" },
    { value: "hostel", label: "Hostel" },
    { value: "library", label: "Library" },
    { value: "washroom", label: "Washroom" },
    { value: "electricity", label: "Electricity" },
    { value: "water", label: "Water" },
    { value: "other", label: "Other" },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      Swal.fire("Required", "Please enter complaint title.", "warning");
      return;
    }

    if (!formData.category) {
      Swal.fire("Required", "Please select a category.", "warning");
      return;
    }

    if (!formData.description.trim()) {
      Swal.fire("Required", "Please describe your complaint.", "warning");
      return;
    }

    if (formData.description.trim().length < 10) {
      Swal.fire(
        "Too Short",
        "Description must contain at least 10 characters.",
        "warning"
      );
      return;
    }

    try {
      setLoading(true);

      const response = await complaintService.createComplaint({
        title: formData.title.trim(),
        category: formData.category,
        description: formData.description.trim(),
      });

      await Swal.fire({
        title: "Complaint Submitted!",
        text: response.message || "Your complaint has been submitted successfully.",
        icon: "success",
        confirmButtonColor: "#4f46e5",
      });

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      console.error("Complaint submission error:", error);

      Swal.fire({
        title: "Submission Failed",
        text:
          error.response?.data?.message ||
          "Unable to submit complaint. Please try again.",
        icon: "error",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={25} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-900">
                CampusCare AI
              </h1>
              <p className="text-xs text-slate-500">
                Student Portal
              </p>
            </div>
          </div>

          <button
            onClick={() => router.push("/dashboard")}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        {/* Page Heading */}
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
            <MessageSquare size={14} />
            Student Support
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Submit a Complaint
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Share your concern with the college administration. Our team
            will review your complaint and take appropriate action.
          </p>
        </div>

        {/* Form Card */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
            <h3 className="text-lg font-bold text-slate-900">
              Complaint Details
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Please provide accurate information.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
              >
                <FileText size={17} className="text-indigo-600" />
                Complaint Title
                <span className="text-red-500">*</span>
              </label>

              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter a short title for your complaint"
                maxLength={120}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />

              <p className="mt-1.5 text-right text-xs text-slate-400">
                {formData.title.length}/120
              </p>
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="category"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
              >
                <Tag size={17} className="text-indigo-600" />
                Complaint Category
                <span className="text-red-500">*</span>
              </label>

              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              >
                <option value="">Select complaint category</option>

                {categories.map((category) => (
                  <option
                    key={category.value}
                    value={category.value}
                  >
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
              >
                <MessageSquare size={17} className="text-indigo-600" />
                Complaint Description
                <span className="text-red-500">*</span>
              </label>

              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Explain your issue in detail. Include relevant information that can help us resolve it."
                rows={6}
                maxLength={2000}
                required
                className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />

              <p className="mt-1.5 text-right text-xs text-slate-400">
                {formData.description.length}/2000
              </p>
            </div>

            {/* Information */}
            <div className="flex gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0 text-amber-600"
              />

              <div>
                <p className="text-sm font-semibold text-amber-900">
                  Before submitting
                </p>

                <p className="mt-1 text-xs leading-5 text-amber-800">
                  Please make sure your complaint details are correct.
                  Avoid submitting duplicate or misleading complaints.
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                disabled={loading}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    Submit Complaint
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Footer Note */}
        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck size={15} />
          Your complaint will be securely submitted to your college.
        </div>
      </main>
    </div>
  );
}