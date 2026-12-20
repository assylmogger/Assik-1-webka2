# Assignment 1 - Contacts API (Node.js, no frameworks)

- **Full name:** Bolatuly Assylzhan
- **Group:** SE-2533
- **Last digit of student ID:** 8
- **Variant:** 8 - Contacts, `/api/contacts`, filter by `group`

A JSON API built with the built-in `http` module only. Data is stored in `data/contacts.json`.

## Install and run

Requires Node.js 22 or newer. There are no runtime dependencies.

```bash
npm install      # nothing to download, creates no dependencies
npm start        # node src/server.js, port from PORT or 3000
npm run dev      # node --watch src/server.js, restarts on changes
```

## Contact fields

| Field | Rule |
|-------|------|
| name | required string |
| email | required string containing `@` |
| phone | required string |
| group | required: `family`, `friends` or `work` |
| id, createdAt, updatedAt | set by the server, ignored if sent by the client |

## Endpoints

| Method | Path | Description | Success | Errors |
|--------|------|-------------|---------|--------|
| GET | `/` | API info | 200 | - |
| GET | `/api/contacts` | List, optional `?group=` filter | 200 | - |
| GET | `/api/contacts/:id` | Get one | 200 | 404 |
| POST | `/api/contacts` | Create | 201 + Location | 400 |
| PUT | `/api/contacts/:id` | Replace | 200 | 400, 404 |
| PATCH | `/api/contacts/:id` | Partial update | 200 | 400, 404 |
| DELETE | `/api/contacts/:id` | Delete | 204 | 404 |

Unknown path gives 404. Known path with an unsupported method gives 405 with an `Allow` header.

### curl examples

```bash
curl http://localhost:3000/
curl "http://localhost:3000/api/contacts?group=work"
curl http://localhost:3000/api/contacts/<id>
curl -X POST http://localhost:3000/api/contacts -H "Content-Type: application/json" \
  -d '{"name":"Ali","email":"ali@example.com","phone":"+7 700 000 00 00","group":"friends"}'
curl -X PUT http://localhost:3000/api/contacts/<id> -H "Content-Type: application/json" \
  -d '{"name":"Ali K","email":"ali@example.com","phone":"+7 700 000 00 00","group":"work"}'
curl -X PATCH http://localhost:3000/api/contacts/<id> -H "Content-Type: application/json" \
  -d '{"phone":"+7 701 000 00 00"}'
curl -X DELETE http://localhost:3000/api/contacts/<id>
```

## Project structure

```
src/server.js     creates the server, logger, top-level error handling
src/router.js     matches method + path to a handler
src/handlers.js   one function per endpoint
src/storage.js    readAll() / writeAll() with fs/promises
src/validate.js   validation rules for contacts
src/utils.js      sendJson(), sendError(), parseBody()
data/contacts.json  sample data
postman/          Postman collection (v2.1)
```

## AI usage statement

Claude (Anthropic) was used to generate the initial code and explanations. I reviewed the code and am able to explain it.
