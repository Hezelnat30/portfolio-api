import { db } from "../../db/client.ts";
import { projects } from "../../db/schema/index.ts";

export const checkHealth = async () => {
  await db.select({ id: projects.id }).from(projects).limit(1);
  return { status: "ok" as const };
};
