# Brute Student Service API

The Brute Android app uses this API to list students, search by name, and retrieve student details. The API runs on Cloudflare Workers with Cloudflare D1. All API routes use the `/api/v1` prefix. Update clients before deployment. The old unversioned paths return 404.

Use your Worker deployment URL as the base URL. The examples below use fictional data.

## List students

`GET /api/v1/students?page=1&limit=2`

| Parameter | Default | Description |
| --- | --- | --- |
| `page` | 1 | Page number, starting at 1 |
| `limit` | 20 | Page size, from 1 to 100 |

Results are ordered by internal ID. If `hasMore` is true, increment `page` and keep the same `limit`. A page beyond the available records returns an empty `students` array.

**200 OK**

```json
{
  "students": [
    { "student_name": "Rahul Example", "roll": "001" },
    { "student_name": "Ananya Example", "roll": "002" }
  ],
  "page": 1,
  "limit": 2,
  "hasMore": true
}
```

## Search students

`GET /api/v1/students/search?q=Rahul%20Example`

The required `q` parameter matches a literal substring of the student name, ignoring case. The API trims surrounding whitespace. URL-encode spaces and other special characters in query values.

Results are ordered by student name and then internal ID. A valid search with no matches returns `[]`.

**200 OK**

```json
[
  { "id": 42, "student_name": "Rahul Example", "roll": "001" }
]
```

## Get student details

`GET /api/v1/students/42`

Use the positive integer `id` from the search response. The database ID is distinct from the school identifiers `student_id`, `roll`, and `enrollment_no`. Keep those values as strings to preserve leading zeros.

**200 OK**

```json
{
  "id": 42,
  "student_id": "ST-0042",
  "student_name": "Rahul Example",
  "enrollment_no": "EN-0042",
  "roll": "001",
  "email": "rahul@example.com",
  "phone": null,
  "address": null,
  "dob": null,
  "gender": null,
  "category": null,
  "father_name": null,
  "mother_name": null,
  "admission_date": null,
  "session": "24",
  "student_type": "Regular",
  "time_taken": null
}
```

The internal `id` is a number. Other student fields are text or `null`.

## Verify a deployment

`GET /api/v1/status`

**200 OK** · `application/json; charset=utf-8`

```json
{"status":"ok"}
```

This route confirms the deployed Worker responds. To verify D1 access, also call a student route using a test deployment with fictional records.

## Student API errors

Student API errors use the JSON shape `{"error":"message"}`.

| Status | When it occurs |
| --- | --- |
| 400 Bad Request | Missing or blank search query, invalid pagination, or an ID beyond JavaScript’s safe integer range |
| 404 Not Found | Unrecognized path or no student with the requested ID |
| 405 Method Not Allowed | A method other than GET is used on a recognized student route. The response includes `Allow: GET`. |
| 500 Internal Server Error | The Worker could not complete the database operation |

## Access

The documented v1 student routes have no authentication. The detail response can contain contact and family information. Use fictional data in shared test deployments, and protect access before serving real student records.
