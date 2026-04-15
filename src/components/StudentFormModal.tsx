import { useEffect, useState } from "react";
import type { Student } from "../types/api";
import type { SaveStudentPayload } from "../api/students";
import { cn } from "../utils/cn";

interface StudentFormModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  student?: Student | null;
  onClose: () => void;
  onSubmit: (payload: SaveStudentPayload) => Promise<void> | void;
}

interface FormState {
  name: string;
  email: string;
  age: string;
  course: string;
}

const MIN_AGE = 16;
const MAX_AGE = 120;

export default function StudentFormModal({
  isOpen,
  mode,
  student,
  onClose,
  onSubmit,
}: StudentFormModalProps) {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    age: "",
    course: "",
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (student) {
      setForm({
        name: student.name ?? "",
        email: student.email ?? "",
        age:
          typeof student.age === "number" && !Number.isNaN(student.age)
            ? String(student.age)
            : "",
        course: student.course ?? "",
      });
    } else {
      setForm({ name: "", email: "", age: "", course: "" });
    }
    setErrors([]);
  }, [isOpen, student]);

  if (!isOpen) return null;

  const validate = (): SaveStudentPayload | null => {
    const nextErrors: string[] = [];

    const name = form.name.trim();
    const email = form.email.trim();
    const course = form.course.trim();

    if (!name) nextErrors.push("Name is required.");
    if (!email) {
      nextErrors.push("Email is required.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.push("Email address is not valid.");
    }

    let age: number | null = null;
    if (form.age.trim()) {
      const parsed = Number.parseInt(form.age.trim(), 10);
      if (Number.isNaN(parsed)) {
        nextErrors.push("Age must be a number.");
      } else if (parsed < MIN_AGE || parsed > MAX_AGE) {
        nextErrors.push(
          `Age must be between ${MIN_AGE} and ${MAX_AGE} years old.`
        );
      } else {
        age = parsed;
      }
    }

    if (!course) nextErrors.push("Course is required.");

    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      return null;
    }

    setErrors([]);
    return { name, email, age, course };
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = validate();
    if (!payload) return;

    try {
      setIsSubmitting(true);
      await onSubmit(payload);
      onClose();
    } catch (err) {
      const message = (err as Error).message || "Unable to save student.";
      setErrors([message]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 px-4 py-6 sm:px-6">
      <div className="absolute inset-0 -z-10" onClick={onClose} />
      <div
        className={cn(
          "relative w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-950/95 p-6 shadow-2xl shadow-black/50",
          "backdrop-blur"
        )}
      >
        <h3 className="mb-2 text-base font-semibold tracking-tight text-slate-50 sm:text-lg">
          {mode === "create" ? "Add Student" : "Edit Student"}
        </h3>
        <p className="mb-4 text-xs text-slate-400 sm:text-sm">
          {mode === "create"
            ? "Create a new student record in the system."
            : "Update the selected student’s details."}
        </p>

        {errors.length > 0 && (
          <div className="mb-4 space-y-1 rounded-lg border border-rose-500/40 bg-rose-950/60 p-3 text-xs text-rose-50">
            {errors.map((err) => (
              <p key={err}>{err}</p>
            ))}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="student-name"
                className="text-xs font-medium text-slate-200 sm:text-sm"
              >
                Name
              </label>
              <input
                id="student-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 shadow-sm outline-none ring-0 transition placeholder:text-slate-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/60"
                placeholder="Jane Doe"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="student-email"
                className="text-xs font-medium text-slate-200 sm:text-sm"
              >
                Email
              </label>
              <input
                id="student-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 shadow-sm outline-none ring-0 transition placeholder:text-slate-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/60"
                placeholder="jane.doe@example.com"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[minmax(0,0.5fr)_minmax(0,1.5fr)]">
            <div className="space-y-1">
              <label
                htmlFor="student-age"
                className="text-xs font-medium text-slate-200 sm:text-sm"
              >
                Age
                <span className="ml-1 text-[10px] font-normal text-slate-500">
                  (optional)
                </span>
              </label>
              <input
                id="student-age"
                type="number"
                min={MIN_AGE}
                max={MAX_AGE}
                value={form.age}
                onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}
                className="block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 shadow-sm outline-none ring-0 transition placeholder:text-slate-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/60"
                placeholder="20"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="student-course"
                className="text-xs font-medium text-slate-200 sm:text-sm"
              >
                Course
              </label>
              <input
                id="student-course"
                type="text"
                value={form.course}
                onChange={(e) => setForm((f) => ({ ...f, course: e.target.value }))}
                className="block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 shadow-sm outline-none ring-0 transition placeholder:text-slate-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/60"
                placeholder="Computer Science"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 shadow-sm transition hover:bg-slate-800 sm:text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-violet-500 to-indigo-500 px-3 py-1.5 text-xs font-medium text-white shadow-lg shadow-violet-500/30 transition hover:from-violet-400 hover:to-indigo-400 disabled:cursor-not-allowed disabled:opacity-70 sm:text-sm"
            >
              {isSubmitting
                ? mode === "create"
                  ? "Creating..."
                  : "Saving..."
                : mode === "create"
                  ? "Create student"
                  : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
