import { Hono } from "hono";
import { success } from "../../lib/response.ts";
import { checkHealth } from "./internal.service.ts";

export const internalRoutes = new Hono().get("/health", async (c) => {
  c.header("Cache-Control", "no-store");
  const data = await checkHealth();
  return c.json(success(data, "Healthy"));
});
