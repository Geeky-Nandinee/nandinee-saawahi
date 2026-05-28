
Install packages:

```bash
npm install
```

Create a `.env` file and add:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
```

Start the server:

```bash
npm run dev
```

---

## Authentication APIs

### Register User

`POST /auth/register`

```json
{
  "name": "Nandinee",
  "email": "nandinee@gmail.com",
  "password": "123456"
}
```

### Login User

`POST /auth/login`

```json
{
  "email": "nandinee@gmail.com",
  "password": "123456"
}
```

### Logout

`POST /auth/logout`

---

## Task APIs

All task routes require token in headers:

```bash
Authorization: Bearer your_token
```

### Create Task

`POST /tasks`

```json
{
  "title": "Complete backend assignment"
}
```

### Get Tasks

`GET /tasks?page=1&limit=10`

### Update Task

`PUT /tasks/:id`

```json
{
  "title": "Updated task",
  "completed": true
}
```

### Delete Task

`DELETE /tasks/:id`
