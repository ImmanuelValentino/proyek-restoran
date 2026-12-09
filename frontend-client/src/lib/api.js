import axios from "axios";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://backend-resto-five.vercel.app";

export const api = axios.create({
  baseURL: API_URL,
});
