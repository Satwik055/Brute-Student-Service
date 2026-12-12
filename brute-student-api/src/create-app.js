import express from "express";
import { createStudentRouter } from "./student-routes.js";

export function createApp(getDatabase) {
  const app = express();
  app.disable("x-powered-by");
  app.disable("etag");

  const prefix = "/api/v1";
  const api = express.Router();
  app.get("/", (_request, response) => response.redirect(`${prefix}/status`));
  api.get("/status", (_request, response) => response.json({ status: "ok" }));

  api.use(createStudentRouter(getDatabase));
  app.use(prefix, api);

  app.use((_request, response) => {
    response.status(404).json({ error: "Not found" });
  });

  app.use((error, _request, response, next) => {
    if (response.headersSent) return next(error);

    console.error("Student query failed", error);
    return response.status(500).json({ error: "Could not load student data" });
  });

  return app;
}
