import { Router } from "express";
import { findStudent, listStudents, searchStudents } from "./student-repository.js";

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

function requireGet(request, response, next) {
  if (request.method === "GET") return next();

  return response.set("Allow", "GET").status(405).json({
    error: "Method not allowed",
  });
}

function queryParams(request) {
  return new URL(request.originalUrl, "http://worker").searchParams;
}

export function createStudentRouter(getDatabase) {
  const router = Router();

  router.all(/^\/students$/, requireGet, async (request, response) => {
    const params = queryParams(request);
    const page = Number(params.get("page") ?? 1);
    const limit = Number(params.get("limit") ?? DEFAULT_PAGE_SIZE);
    const offset = (page - 1) * limit;

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > MAX_PAGE_SIZE ||
      !Number.isSafeInteger(offset)
    ) {
      return response.status(400).json({
        error: "Use page >= 1 and limit between 1 and 100.",
      });
    }

    const students = await listStudents(getDatabase(), limit + 1, offset);

    return response.json({
      students: students.slice(0, limit),
      page,
      limit,
      hasMore: students.length > limit,
    });
  });

  router.all(/^\/students\/search$/, requireGet, async (request, response) => {
    const query = (queryParams(request).get("q") ?? "").trim().toLowerCase();

    if (!query) {
      return response.status(400).json({
        error: "Provide a name in the q parameter.",
      });
    }

    const students = await searchStudents(getDatabase(), query);
    return response.json(students);
  });

  router.all(/^\/students\/([1-9]\d*)\/?$/, requireGet, async (request, response) => {
    const id = Number(request.params[0]);

    if (!Number.isSafeInteger(id)) {
      return response.status(400).json({ error: "Invalid student ID" });
    }

    const student = await findStudent(getDatabase(), id);

    if (!student) {
      return response.status(404).json({ error: "Student not found" });
    }

    return response.json(student);
  });

  return router;
}