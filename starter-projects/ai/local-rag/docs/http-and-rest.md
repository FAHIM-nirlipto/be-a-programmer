# HTTP and REST APIs

HTTP is a request-response protocol. A client sends a request made of a method, a path,
headers and an optional body; the server answers with a status code, headers and a body.

## Methods

REST APIs use HTTP methods to express intent. GET reads a resource and must not change
anything on the server. POST creates a new resource. PUT replaces a resource completely,
while PATCH changes only some of its fields. DELETE removes a resource. GET, PUT and DELETE
are idempotent: sending the same request twice leaves the server in the same state as
sending it once. POST is not idempotent, which is why a double-clicked "Buy" button can
create two orders.

## Status codes

Status codes are grouped by their first digit. 2xx means success: 200 OK, 201 Created and
204 No Content. 4xx means the client made a mistake: 400 Bad Request for invalid input,
401 Unauthorized when no valid credentials were sent, 403 Forbidden when the user is known
but not allowed, 404 Not Found and 409 Conflict, for example when an email address is
already taken. 5xx means the server failed, such as 500 Internal Server Error.

## Resources and URLs

Good REST URLs name things, not actions: `/api/students/42` rather than
`/api/getStudent?id=42`. Collections are plural nouns. Large collections are paginated with
query parameters such as `?page=0&size=20`, and the response tells the client how many
pages exist in total.

## Statelessness

Each request must carry everything the server needs to handle it. Instead of a server-side
session, many APIs expect a bearer token in the `Authorization` header on every request.
