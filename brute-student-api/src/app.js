import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";
import express from "express";
import { createStudentRouter } from "./student-routes.js";

const app = express();
app.disable("x-powered-by");
app.disable("etag");

app.get("/", (_request, response) => response.redirect("/status"));
app.get("/status", (_request, response) => response.json({ status: "ok" }));

app.get(/^\/hello-world$/, (request, response, next) => {
  if (request.method === "HEAD") return next();
  return response.type("text/plain").send("Hello World");
});

app.use(createStudentRouter(() => env.DB));

app.use((_request, response) => {
  response.status(404).json({ error: "Not found" });
});

app.use((error, _request, response, next) => {
  if (response.headersSent) return next(error);

  console.error("Student query failed", error);
  return response.status(500).json({ error: "Could not load student data" });
});

const port = 3000;
app.listen(port);

export default httpServerHandler({ port });