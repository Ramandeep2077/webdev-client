import { create } from "zustand";
import courseData from "../database/courses.json";
import moduleData from "../database/modules.json";
import { http, axiosWithCredentials } from "./api";

export type Course = (typeof courseData)[number];
export type CourseInput = Pick<Course, "courseNumber" | "name" | "subtitle" | "startDate">;
export type CourseModule = (typeof moduleData)[number];

type KambazState = {
  courses: Course[];
  modules: CourseModule[];
  enrolledIds: string[];
  fetchCourses: () => Promise<void>;
  fetchMyCourses: (userId: string) => Promise<void>;
  addCourse: (course: CourseInput) => Promise<void>;
  updateCourse: (id: string, course: CourseInput) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  enrollIntoCourse: (userId: string, courseId: string) => Promise<void>;
  unenrollFromCourse: (userId: string, courseId: string) => Promise<void>;
  fetchModules: (courseId: string) => Promise<void>;
  addModule: (courseId: string) => Promise<void>;
  updateModule: (id: string, name: string) => Promise<void>;
  deleteModule: (id: string) => Promise<void>;
};

export const useKambazStore = create<KambazState>((set) => ({
  courses: courseData,
  modules: moduleData,
  enrolledIds: [],
  fetchCourses: async () => {
    try {
      const response = await http.get<Course[]>("/api/courses");
      set({ courses: response.data });
    } catch {
      // Keep the bundled data available when the server is not running.
      set({ courses: courseData });
    }
  },
  fetchMyCourses: async (userId) => {
    try {
      const response = await axiosWithCredentials.get<Course[]>(`/api/users/${userId}/courses`);
      set({ enrolledIds: response.data.map((c) => c._id) });
    } catch {
      set({ enrolledIds: [] });
    }
  },
  addCourse: async (course) => {
    const response = await axiosWithCredentials.post<Course>("/api/courses", {
      ...course,
      image: "/images/reactjs.jpg",
      term: "Fall 2026",
    });
    set((state) => ({
      courses: [...state.courses, response.data],
      enrolledIds: [...state.enrolledIds, response.data._id],
    }));
  },
  updateCourse: async (id, course) => {
    const response = await axiosWithCredentials.put<Course>(`/api/courses/${id}`, course);
    set((state) => ({
      courses: state.courses.map((existing) =>
        existing._id === id ? response.data : existing,
      ),
    }));
  },
  deleteCourse: async (id) => {
    await axiosWithCredentials.delete(`/api/courses/${id}`);
    set((state) => ({
      courses: state.courses.filter((course) => course._id !== id),
      modules: state.modules.filter((module) => module.course !== id),
      enrolledIds: state.enrolledIds.filter((eid) => eid !== id),
    }));
  },
  enrollIntoCourse: async (userId, courseId) => {
    await axiosWithCredentials.post(`/api/users/${userId}/courses/${courseId}`);
    set((state) => ({ enrolledIds: [...new Set([...state.enrolledIds, courseId])] }));
  },
  unenrollFromCourse: async (userId, courseId) => {
    await axiosWithCredentials.delete(`/api/users/${userId}/courses/${courseId}`);
    set((state) => ({ enrolledIds: state.enrolledIds.filter((id) => id !== courseId) }));
  },
  fetchModules: async (courseId) => {
    try {
      const response = await http.get<CourseModule[]>(`/api/courses/${courseId}/modules`);
      set((state) => ({
        modules: [
          ...state.modules.filter((module) => module.course !== courseId),
          ...response.data,
        ],
      }));
    } catch {
      set({ modules: moduleData });
    }
  },
  addModule: async (courseId) => {
    const response = await http.post<CourseModule>(`/api/courses/${courseId}/modules`, {
      name: "New Module",
      lessons: [],
    });
    set((state) => ({ modules: [...state.modules, response.data] }));
  },
  updateModule: async (id, name) => {
    const response = await http.put<CourseModule>(`/api/modules/${id}`, { name });
    set((state) => ({
      modules: state.modules.map((module) =>
        module._id === id ? response.data : module,
      ),
    }));
  },
  deleteModule: async (id) => {
    await http.delete(`/api/modules/${id}`);
    set((state) => ({
      modules: state.modules.filter((module) => module._id !== id),
    }));
  },
}));
