import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "../src/create-app.js";

test("only v1 exposes status and student routes", async (t) => {
  const student = { id: 42, student_name: "Example" };
  const db = {
    prepare() { return this; },
    bind() { return this; },
    all() { return { results: [student] }; },
    first() { return student; },
  };
  const server = createApp(() => db).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise(resolve => server.once("listening", resolve));
  const get = path => fetch(`http://127.0.0.1:${server.address().port}${path}`, { redirect: "manual" });

  assert.equal((await get("/")).headers.get("location"), "/api/v1/status");
  assert.deepEqual(await (await get("/api/v1/status")).json(), { status: "ok" });
  for (const path of ["/status", "/students?page=1", "/students/search?q=example", "/students/42"]) {
    assert.equal((await get("/api/v1" + path)).status, 200, path);
    assert.equal((await get(path)).status, 404, path);
    assert.equal((await get("/api/v2" + path)).status, 404, path);
  }
  assert.equal((await get("/api/v1/students/search")).status, 400);
});
