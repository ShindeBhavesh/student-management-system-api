import { useEffect, useState } from "react";
import type { Student } from "../types/api";
import {
  createStudent,
  deleteStudent,
  getStudents,
  updateStudent,
  type SaveStudentPayload,
} from "../api/students";
import StudentFormModal from "./StudentFormModal";

interface StudentsViewProps {
  token: string;
}

export default function StudentsView({ token }: StudentsViewProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getStudents(token);
        const sorted = [...data].sort((a, b) =>
          new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
        );
        setStudents(sorted);
      } catch (err) {
        const message = (err as Error).message || "Unable to load students.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [token]);

  const openCreateModal = () => {
    setSelectedStudent(null);
    setModalMode("create");
    setIsModalOpen(true);
  };

  const openEditModal = (student: Student) => {
    setSelectedStudent(student);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleCreateOrUpdate = async (payload: SaveStudentPayload) => {
    setIsMutating(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (modalMode === "create") {
        const created = await createStudent(payload, token);
        setStudents((prev) => [created, ...prev]);
        setSuccessMessage("Student created successfully.");
      } else if (selectedStudent) {
        const updated = await updateStudent(selectedStudent.id, payload, token);
        setStudents((prev) =>
          prev.map((s) => (s.id === updated.id ? updated : s))
        );
        setSuccessMessage("Student updated successfully.");
      }
    } catch (err) {
      const message = (err as Error).message || "Unable to save student.";
      setError(message);
      throw err;
    } finally {
      setIsMutating(false);
    }
  };

  const handleDelete = async (student: Student) => {
    const confirmed = window.confirm(
      `Delete student "${student.name}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setIsMutating(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await deleteStudent(student.id, token);
      setStudents((prev) => prev.filter((s) => s.id !== student.id));
      setSuccessMessage("Student deleted successfully.");
    } catch (err) {
      const message = (err as Error).message || "Unable to delete student.";
      setError(message);
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <section className="flex flex-1 flex-col rounded-2xl border border-slate-800/80 bg-slate-950/80 p-4 shadow-xl shadow-black/40 sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-50 sm:text-lg">
            Students
          </h2>
          <p className="text-xs text-slate-400 sm:text-sm">
            View, create, update, and delete student records through the secured
            API.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={isMutating}
          className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-1.5 text-xs font-medium text-white shadow-lg shadow-emerald-500/30 transition hover:from-emerald-400 hover:to-teal-400 disabled:cursor-not-allowed disabled:opacity-70 sm:text-sm"
        >
          + Add student
        </button>
      </div>

      {error && (
        <div className="mb-3 rounded-lg border border-rose-500/40 bg-rose-950/60 px-3 py-2 text-xs text-rose-50 sm:text-sm">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="mb-3 rounded-lg border border-emerald-500/40 bg-emerald-950/60 px-3 py-2 text-xs text-emerald-50 sm:text-sm">
          {successMessage}
        </div>
      )}

      <div className="relative -mx-3 -mb-3 flex-1 overflow-auto rounded-xl border border-slate-800 bg-slate-950/60 px-3 pb-3 pt-2">
        {isLoading ? (
          <div className="flex h-48 items-center justify-center text-sm text-slate-400">
            Loading students...
          </div>
        ) : students.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center text-center text-sm text-slate-400">
            <p className="font-medium text-slate-300">No students found</p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Use the "Add student" button to create your first record. All
              operations go through the secured ASP.NET Core Web API.
            </p>
          </div>
        ) : (
          <table className="min-w-full border-separate border-spacing-y-2 text-left text-xs text-slate-200 sm:text-sm">
            <thead className="sticky top-0 z-10 bg-slate-950/95">
              <tr className="text-[11px] uppercase tracking-wide text-slate-400 sm:text-xs">
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Email</th>
                <th className="px-3 py-2 font-medium">Age</th>
                <th className="px-3 py-2 font-medium">Course</th>
                <th className="px-3 py-2 font-medium">Created</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr
                  key={student.id}
                  className="rounded-xl border border-slate-800/80 bg-slate-900/80 text-xs text-slate-100 shadow-sm shadow-black/30 sm:text-sm"
                >
                  <td className="whitespace-nowrap px-3 py-2 font-medium">
                    {student.name}
                  </td>
                  <td className="px-3 py-2 text-slate-300">{student.email}</td>
                  <td className="px-3 py-2 text-slate-300">
                    {typeof student.age === "number" && !Number.isNaN(student.age)
                      ? student.age
                      : "—"}
                  </td>
                  <td className="px-3 py-2 text-slate-300">{student.course}</td>
                  <td className="px-3 py-2 text-xs text-slate-400">
                    {new Date(student.createdDate).toLocaleString()}
                  </td>
                  <td className="px-3 py-2 text-right text-xs">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(student)}
                        className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-100 shadow-sm transition hover:bg-slate-800 sm:px-3 sm:text-xs"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(student)}
                        disabled={isMutating}
                        className="rounded-lg border border-rose-600/80 bg-rose-900/80 px-2 py-1 text-[11px] font-medium text-rose-50 shadow-sm transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-70 sm:px-3 sm:text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <StudentFormModal
        isOpen={isModalOpen}
        mode={modalMode}
        student={selectedStudent}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdate}
      />
    </section>
  );
}
