"use server";
import { apiPost, ApiError } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/error-message";
import { revalidatePath } from "next/cache";

interface CreateUserInput {
  name: string;
  username: string;
  email: string;
  phone?: string;
  website?: string;
  address?: {
    street?: string;
    suite?: string;
    city?: string;
    zipcode?: string;
    geo?: { lat?: string; lng?: string };
  };
  company?: { name?: string; catchPhrase?: string; bs?: string };
}

const prune = <T extends Record<string, unknown>>(obj: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(obj).filter(
      ([, v]) => v !== "" && v !== null && v !== undefined,
    ),
  ) as Partial<T>;

export async function createUser(input: CreateUserInput) {
  try {
    const address = input.address
      ? {
          ...prune(input.address),
          ...(input.address.geo ? { geo: prune(input.address.geo) } : {}),
        }
      : undefined;

    const payload = {
      name: input.name,
      username: input.username,
      email: input.email,
      ...(input.phone ? { phone: input.phone } : {}),
      ...(input.website ? { website: input.website } : {}),
      ...(address ? { address } : {}),
      ...(input.company ? { company: prune(input.company) } : {}),
    };

    const user = await apiPost("/users", payload);
    revalidatePath("/users");
    return { ok: true as const, user };
  } catch (e) {
    return {
      ok: false as const,
      status: e instanceof ApiError ? e.status : 0,
      message: getApiErrorMessage(e),
    };
  }
}
