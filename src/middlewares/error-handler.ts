import type { ErrorHandler, NotFoundHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { failure } from "../lib/response.ts";

export const errorHandler: ErrorHandler = (err, c) => {
  if (err instanceof HTTPException) {
    return c.json(failure(err.message), err.status);
  }
  console.error(err);
  return c.json(failure("Internal server error"), 500);
};

export const notFoundHandler: NotFoundHandler = (c) => {
  return c.json(failure("Route not found"), 404);
};
