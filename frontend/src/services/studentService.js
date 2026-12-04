import api from "@/lib/api";

export const studentService = {
  getAllStudents: async (params = {}) => {
    const response = await api.get("/students", {
      params,
    });

    return response.data;
  },
};