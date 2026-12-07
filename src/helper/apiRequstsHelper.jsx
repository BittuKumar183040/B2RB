import axios from "axios";

const backendAPI = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:3000" : "/"),
  withCredentials: true,
});

export default backendAPI;
