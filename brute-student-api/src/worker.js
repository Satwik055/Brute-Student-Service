export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isList = url.pathname === "/students";
    const isSearch = url.pathname === "/students/search";
    const detailRoute = url.pathname.match(/^\/students\/([1-9]\d*)\/?$/);

    if (
      request.method === "GET" &&
      new URL(request.url).pathname === "/hello-world"
    ) {
      return new Response("Hello World", {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    if (!isList && !isSearch && !detailRoute) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }


    if (request.method !== "GET") {
      return Response.json(
        { error: "Method not allowed" },
        { status: 405, headers: { Allow: "GET" } }
      );
    }

    try {
      // GET /students/search?q=rahul
      if (isSearch) {
        const query = (url.searchParams.get("q") ?? "").trim().toLowerCase();

        if (!query) {
          return Response.json(
            { error: "Provide a name in the q parameter." },
            { status: 400 }
          );
        }

        const { results } = await env.DB
          .prepare(`
            SELECT id, student_name, roll
            FROM student
            WHERE student_name IS NOT NULL
            ORDER BY student_name, id
          `)
          .all();

        return Response.json(
          results.filter(({ student_name }) =>
            student_name.toLowerCase().includes(query)
          )
        );
      }

      // GET /students/42
      if (detailRoute) {
        const id = Number(detailRoute[1]);

        if (!Number.isSafeInteger(id)) {
          return Response.json({ error: "Invalid student ID" }, { status: 400 });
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
          return Response.json({ error: "Student not found" }, { status: 404 });
        }

        return Response.json(student);
      }

      // GET /students?page=1&limit=20
      const page = Number(url.searchParams.get("page") ?? "1");
      const limit = Number(url.searchParams.get("limit") ?? "20");
      const offset = (page - 1) * limit;

      if (
        !Number.isSafeInteger(page) || page < 1 ||
        !Number.isSafeInteger(limit) || limit < 1 || limit > 100 ||
        !Number.isSafeInteger(offset)
      ) {
        return Response.json(
          { error: "Use page >= 1 and limit between 1 and 100." },
          { status: 400 }
        );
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

      return Response.json({
        students: results.slice(0, limit),
        page,
        limit,
        hasMore: results.length > limit,
      });
    } catch (error) {
      console.error("Student query failed", error);
      return Response.json(
        { error: "Could not load student data" },
        { status: 500 }
      );
    }
  },
};