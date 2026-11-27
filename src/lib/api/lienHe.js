import { axiosClient } from "@/lib/axiosClient";

export async function submitContact(payload) {
  return await axiosClient.post("/api/contact", payload);
}
