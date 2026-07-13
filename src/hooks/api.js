import axios from "axios";

const API = axios.create({
  baseURL: "https://gym-app-66of.onrender.com/api",
  timeout: 30000,
  headers: {
    Accept: "application/json",
  },
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log(
      "API Error:",
      error.response?.status,
      error.response?.data || error.message
    );

    return Promise.reject(error);
  }
);

export default API;