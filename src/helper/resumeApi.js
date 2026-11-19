import backendAPI from "./apiRequstsHelper";

export const listResumes = async () => (await backendAPI.get("/api/resumes")).data.resumes;
export const getResume = async (id) => (await backendAPI.get(`/api/resumes/${id}`)).data.resume;
export const createResume = async (payload) => (await backendAPI.post("/api/resumes", payload)).data.resume;
export const updateResume = async (id, payload) => (await backendAPI.put(`/api/resumes/${id}`, payload)).data.resume;
export const deleteResume = (id) => backendAPI.delete(`/api/resumes/${id}`);
export const listTemplates = async () => (await backendAPI.get("/api/resumes/templates")).data.templates;
