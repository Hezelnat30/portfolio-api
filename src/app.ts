import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { requestId } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import { env } from "./config/env.js";
import { failure, success } from "./lib/response.ts";
import { errorHandler, notFoundHandler } from "./middlewares/error-handler.ts";
import { internalRoutes } from "./modules/internal/internal.routes.ts";

const app = new Hono().basePath("/v1");

app.use(requestId());
app.use(cors({ origin: env.SITE_ORIGINS, credentials: true }));
app.use(logger());
app.use(secureHeaders());
app.use(
  bodyLimit({
    maxSize: 100 * 1024,
    onError: (c) => c.json(failure("Request body too large"), 413),
  }),
);

app.get("/", (c) => {
  c.header("Cache-Control", "no-store");
  return c.json(success({ status: "ok" }, "API is running"));
});
app.route("/internal", internalRoutes);

app.notFound(notFoundHandler);
app.onError(errorHandler);

export default app;
