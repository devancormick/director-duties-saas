import "server-only";
import { headers } from "next/headers";
import { createCaller } from "~/server/api/root";
import { createContext } from "~/server/api/context";

export const api = async () => {
  const heads = new Headers(await headers());
  return createCaller(await createContext({ req: { headers: heads } } as any));
};
