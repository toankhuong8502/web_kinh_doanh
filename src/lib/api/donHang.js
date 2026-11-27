import { axiosClient } from "@/lib/axiosClient";

export async function createOrder(payload) {
  return await axiosClient.post("/api/orders", payload);
}

export async function fetchOrders() {
  // Dự phòng khi backend bổ sung endpoint GET /api/orders
  try {
    return await axiosClient.get("/api/orders");
  } catch {
    return null;
  }
}
