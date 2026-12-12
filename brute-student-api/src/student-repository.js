export async function listStudents(db, limit, offset) {
  const { results } = await db
    .prepare(`
      SELECT id, student_name, roll
      FROM student
      ORDER BY id
      LIMIT ? OFFSET ?
    `)
    .bind(limit, offset)
    .all();

  return results;
}

export async function searchStudents(db, query) {
  const { results } = await db
    .prepare(`
      SELECT id, student_name, roll
      FROM student
      WHERE student_name IS NOT NULL
      ORDER BY student_name, id
    `)
    .all();

  return results.filter(({ student_name }) =>
    student_name.toLowerCase().includes(query)
  );
}

export function findStudent(db, id) {
  return db
    .prepare(`
      SELECT
        id, student_id, student_name, enrollment_no, roll, password,
        email, phone, address, dob, gender, category,
        father_name, mother_name, admission_date, session,
        student_type, time_taken
      FROM student
      WHERE id = ?
    `)
    .bind(id)
    .first();
}