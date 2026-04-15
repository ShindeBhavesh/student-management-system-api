import { apiRequest } from "./client";
import type { Student } from "../types/api";

export interface SaveStudentPayload {
  name: string;
  email: string;
  age?: number | null;
  course: string;
}

export function getStudents(token: string): Promise<Student[]> {
  return apiRequest<Student[]>("/api/students", { token });
}

export function getStudentById(id: number, token: string): Promise<Student> {
  return apiRequest<Student>(`/api/students/${id}`, { token });
}

export function createStudent(
  payload: SaveStudentPayload,
  token: string
): Promise<Student> {
  return apiRequest<Student>("/api/students", {
    method: "POST",
    body: payload,
    token,
  });
}

export function updateStudent(
  id: number,
  payload: SaveStudentPayload,
  token: string
): Promise<Student> {
  return apiRequest<Student>(`/api/students/${id}`, {
    method: "PUT",
    body: payload,
    token,
  });
}

export function deleteStudent(id: number, token: string): Promise<null> {
  return apiRequest<null>(`/api/students/${id}`, {
    method: "DELETE",
    token,
  });
}
