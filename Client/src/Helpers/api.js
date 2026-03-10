// api.js
import axios from "axios";

const api = axios.create({
  baseURL: "https://localhost:7277/api", // your backend root URL
  headers: {
    "Content-Type": "application/json",
  },
   // Include cookies in requests
   withCredentials:true,
});

export default api;

