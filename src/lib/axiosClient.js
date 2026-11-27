import axios from "axios";

const baseURL = (import.meta.env.VITE_API_BASE_URL || "https://web-kinh-doanh-api.onrender.com").replace(/\/+$/, "");

export const axiosClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 30000,
});

axiosClient.interceptors.response.use(
  (response) => {
    const resData = response.data;
    if (resData && typeof resData === "object" && "success" in resData) {
      if (!resData.success) {
        let errorMsg = resData.message || "Yêu cầu thất bại.";
        if (resData.errors && typeof resData.errors === "object") {
          const detail = Object.values(resData.errors).flat().join(" ");
          if (detail) errorMsg += ` (${detail})`;
        }
        const customError = new Error(errorMsg);
        customError.status = response.status;
        customError.data = resData;
        return Promise.reject(customError);
      }
      return resData.data;
    }
    return resData;
  },
  (error) => {
    let message = error.response?.data?.message || error.message || "Lỗi kết nối tới máy chủ.";
    if (error.response?.data?.errors && typeof error.response.data.errors === "object") {
      const detail = Object.values(error.response.data.errors).flat().join(" ");
      if (detail) message += ` (${detail})`;
    }
    const err = new Error(message);
    err.status = error.response?.status;
    err.data = error.response?.data;
    return Promise.reject(err);
  }
);
