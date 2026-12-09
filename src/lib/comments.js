import { api } from "./api";

export const getComments = async () => {
  const res = await api.get("/comments");
  return res.data;
};
