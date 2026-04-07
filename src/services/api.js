import axios from "axios";
import { setupAxios } from "./auth";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

setupAxios(api);

export default api;
