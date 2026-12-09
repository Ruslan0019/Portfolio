import { api } from "./api";

export const getUsers = async () => {
  const res = await api.get("/users");
  return res.data;
};
export const createUser = async (payload) => {
  const res = await api.post("/users", payload);
  return res.data;
};
