import axios from "axios";

const defaultOrigin = window.location.hostname === "b2rb.betoo.co.in"
  ? "https://b2rb-api.betoo.co.in"
  : (import.meta.env.DEV ? "http://localhost:3000" : "/");

const backendAPI = axios.create({
  baseURL: import.meta.env.VITE_API_URL || defaultOrigin,
  withCredentials: true,
});

export default backendAPI;
