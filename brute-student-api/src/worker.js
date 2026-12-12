import { env } from "cloudflare:workers";
import { httpServerHandler } from "cloudflare:node";
import express from "express";

const app = express();
app.disable("x-powered-by");
app.disable("etag");

function requireGet(request, response, next) {
  if (request.method !== "GET") {
    return response.set("Allow", "GET").status(405).json({
      error: "Method not allowed",
    });
  }
  next();
}

app.get("/", (_request, response) => {
  return response.redirect("/status");
});

app.get("/status", (_request, response) => {
  return response.json({ status: "ok" });
});

app.all(/^\/hello-world$/, (request, response) => {
  if (request.method !== "GET") {
    return response.status(404).json({ error: "Not found" });
  }
  return response.type("text/plain").send("Hello World");
});

app.all(/^\/students\/search$/, requireGet, async (request, response) => {
  const { searchParams } = new URL(request.originalUrl, "http://worker");
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();

  if (!query) {
    return response.status(400).json({
      error: "Provide a name in the q parameter.",
    });
  }

  const { results } = await env.DB
    .prepare(`
      SELECT id, student_name, roll
      FROM student
      WHERE student_name IS NOT NULL
      ORDER BY student_name, id
    `)
    .all();

  return response.json(
    results.filter(({ student_name }) =>
      student_name.toLowerCase().includes(query)
    )
  );
});

app.all(/^\/students\/([1-9]\d*)\/?$/, requireGet, async (request, response) => {
  const id = Number(request.params[0]);

  if (!Number.isSafeInteger(id)) {
    return response.status(400).json({ error: "Invalid student ID" });
  }

  const student = await env.DB
    .prepare(`
      SELECT
        id, student_id, student_name, enrollment_no, roll,
        email, phone, address, dob, gender, category,
        father_name, mother_name, admission_date, session,
        student_type, time_taken
      FROM student
      WHERE id = ?
    `)
    .bind(id)
    .first();

  if (!student) {
    return response.status(404).json({ error: "Student not found" });
  }

  return response.json(student);
});

app.all(/^\/students$/, requireGet, async (request, response) => {
  const { searchParams } = new URL(request.originalUrl, "http://worker");
  const page = Number(searchParams.get("page") ?? "1");
  const limit = Number(searchParams.get("limit") ?? "20");
  const offset = (page - 1) * limit;

  if (
    !Number.isSafeInteger(page) || page < 1 ||
    !Number.isSafeInteger(limit) || limit < 1 || limit > 100 ||
    !Number.isSafeInteger(offset)
  ) {
    return response.status(400).json({
      error: "Use page >= 1 and limit between 1 and 100.",
    });
  }

  const { results } = await env.DB
    .prepare(`
      SELECT id, student_name, roll
      FROM student
      ORDER BY id
      LIMIT ? OFFSET ?
    `)
    .bind(limit + 1, offset)
    .all();

  return response.json({
    students: results.slice(0, limit),
    page,
    limit,
    hasMore: results.length > limit,
  });
});

app.use((request, response) => {
  response.status(404).json({ error: "Not found" });
});

app.use((error, request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }
  console.error("Student query failed", error);
  return response.status(500).json({ error: "Could not load student data" });
});

const port = 3000;
app.listen(port);
export default httpServerHandler({ port });