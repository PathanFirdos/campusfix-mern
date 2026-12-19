# CampusFix (MERN)

A small full-stack web app where students report campus problems (Wi-Fi, water, classroom, lab, security and more) and an admin tracks them and updates their status.

This is a small MERN-only version of a bigger campus complaint idea. It was built for the Frigga Cloud Software Developer Intern technical assessment, using the Code0 VS Code extension during development.

## Problem it solves

On a campus, problems like broken Wi-Fi or a water cooler that does not work are often reported by word of mouth and then forgotten. CampusFix gives students one place to report a problem and see its status, and gives the admin one list to manage.

## Features

**Student**
- Register and log in
- Report a problem: title, category, location, description
- See only their own complaints, with a status badge (Open, In Progress, Resolved)
- Filter their complaints by status

**Admin**
- See all complaints, with the name of the student who reported each one
- Change the status of any complaint
- Filter all complaints by status

**Security and quality**
- Passwords are hashed with bcrypt
- Login uses JWT (token expires in 1 day)
- Role check on the server: only an admin can change a status (a student gets 403)
- Public registration always creates a `student`; the `role` field in the request body is ignored
- Input validation on the server (email format, password length, allowed categories and statuses, id format)
- Clear error messages, and 400/401/403/404 codes for user mistakes (not 500)

## Tech stack

| Part | Technology |
|---|---|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express |
| Frontend | React (Vite), React Router |
| Auth | JWT, bcryptjs |

## Application architecture

```
Browser (React, port 5173)
        |  fetch + JWT in Authorization header
        v
Express API (port 5000)
   routes -> middleware (protect, adminOnly) -> Mongoose models
        |
        v
MongoDB (campusfix database)
```

**Project structure**

```
campusfix-mern/
  client/                 React app (Vite)
    src/
      api.js              one helper for all API calls
      AuthContext.jsx     keeps the logged-in user and token
      App.jsx             routes (the dashboard needs login)
      pages/
        Login.jsx         login and register
        Dashboard.jsx     student and admin view
        ComplaintForm.jsx new complaint form
        ComplaintList.jsx list of complaints (admin gets status dropdown)
  server/
    src/
      config/             database connection
      middleware/auth.js  protect and adminOnly
      models/             User, Complaint
      routes/             auth.js, complaints.js
      app.js              Express app
      server.js           entry point
    scripts/
      seedAdmin.js        creates the first admin user
      testComplaints.js   automated API test (21 checks)
  docs/
    CODE0_NOTES.md        notes on how I used Code0
```

**API endpoints**

| Method | Path | Who | What it does |
|---|---|---|---|
| GET | `/api/health` | anyone | health check |
| POST | `/api/auth/register` | anyone | create a student account |
| POST | `/api/auth/login` | anyone | log in, returns user and token |
| GET | `/api/auth/me` | logged in | get the logged-in user |
| POST | `/api/complaints` | logged in | create a complaint |
| GET | `/api/complaints` | logged in | admin: all complaints, student: own complaints. Optional `?status=Open` |
| PATCH | `/api/complaints/:id/status` | admin only | change the status |

## Setup and installation

**You need:** Node.js 18 or newer, npm, Git, and MongoDB running locally (default port 27017).

```bash
git clone https://github.com/PathanFirdos/campusfix-mern.git
cd campusfix-mern
```

**1. Backend**

```bash
cd server
npm install
```

Create your `.env` file from the example (Windows PowerShell: `Copy-Item .env.example .env`, macOS/Linux: `cp .env.example .env`), then open it and set a long random `JWT_SECRET`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/campusfix
JWT_SECRET=change_this_to_a_long_random_string
```

Create the first admin user (one time):

```bash
node scripts/seedAdmin.js
```

This creates `admin@campusfix.com` with the password `Admin@123`. This is a demo account. To use another password, set `ADMIN_PASSWORD` in `.env` before running the script.

**2. Frontend**

```bash
cd ../client
npm install
```

The frontend calls the API at `http://localhost:5000/api` (set in `client/src/api.js`).

## How to run

Use two terminals.

**Terminal 1: backend**

```bash
cd server
npm run dev
```

You should see `Server running on port 5000` and `MongoDB connection successful`.

**Terminal 2: frontend**

```bash
cd client
npm run dev
```

Open `http://localhost:5173`.

- Student: click "Create an account" and register.
- Admin: log in with `admin@campusfix.com` and the password from the seed step.

## Testing

I tested in three ways.

**1. Automated API test (21 checks).** With the backend running and the admin seeded:

```bash
cd server
npm test
```

`npm test` runs `scripts/testComplaints.js`. It creates two students, logs in as admin, and checks, for example:
- creating a complaint needs a login (401)
- an invalid category or a missing title is rejected (400)
- a title, description or location that is too long is rejected (400, with an error entry for that field)
- a student sees only their own complaints
- a student cannot change a status (403)
- an admin can change a status, and invalid ids and statuses are rejected (400/404)

Expected result: `Result: 21 passed, 0 failed`.

**2. Authentication checks.** I tested register and login with a script as well: duplicate email (409), short password (400), wrong password and wrong email (401), missing password (400), uppercase email login, and a role sent in the register body being ignored. This testing found two real bugs: the register crash from the Mongoose 9 hook (see Task 2 below) and the login bug below.

**3. Manual testing in the browser.** I went through the full flow as a student and as an admin: login, wrong password message, submit a complaint, admin changes the status, the student sees the new status, the filter, and refresh while logged in.

**Bug found by testing:** Logging in without a password returned a 500 error, because bcrypt received `undefined`. I fixed it by validating the input at the start of the login route (both values must be non-empty strings, which also blocks NoSQL injection through objects), so it now returns 400.

## Screenshots

| Screen | File |
|---|---|
| Login page | `docs/screenshots/login.png` |
| Student dashboard (form and my complaints) | `docs/screenshots/student.png` |
| Admin dashboard (all complaints and status dropdown) | `docs/screenshots/admin.png` |

![Login](docs/screenshots/login.png)
![Student](docs/screenshots/student.png)
![Admin](docs/screenshots/admin.png)

## AI development experience (Code0)

I used the Code0 VS Code extension during development. Full notes are in [`docs/CODE0_NOTES.md`](docs/CODE0_NOTES.md).

I used Code0 to review code, to build the authentication feature, and to add tests. I read the changes it made and tested the results myself, because its own checks were limited (for the auth task it only ran a syntax check).

### Code0 tasks

**Task 1: Review of `Dashboard.jsx`.**
- How it helped: it gave a correct step by step explanation and 7 suggestions.
- What I verified myself: I rejected 2 wrong claims. Code0 said the list does not refresh when the filter changes (it does, because `load` uses `useCallback` with `filter` and `token`), and that logout does not clear the token (it does, `logout()` in `AuthContext.jsx` removes it).
- Final outcome: no code changed. The remaining suggestions are small, so I listed them under known limitations.

**Task 2: Authentication (register, login, JWT) with a plan-first workflow.**
- How it helped: I gave Code0 a clear prompt (User model, register/login/me routes, JWT middleware, role always `student`, one generic login error, no new packages). Code0 wrote a plan first and waited for my approval, then split the work into 4 tasks and wrote the files in `server/src`.
- What I verified myself: I read all the generated code and then ran live API tests against a real MongoDB. Code0 had only run a syntax check (`node --check`), because it had no database in its environment. My tests found that **register crashed with a 500 error** (`next is not a function`). The `pre('save')` hook used the old callback style, which does not work with Mongoose 9. I changed it to an `async` hook with `await bcrypt.hash(...)`. The diagnosis and this fix were done with help from Claude (a separate AI assistant, not Code0). A later test also found that login without a password returned 500, so I added input validation (both fields must be non-empty strings) and it now returns 400.
- Final outcome: register, login and `/me` work. Duplicate email gives 409, wrong credentials give the same 401 message, a `role` sent in the register body is ignored, and `/me` without a token gives 401.

**Task 3: Regression tests for the length limits.**
- How it helped: after I added max-length validation to the complaint fields (title 100, description 1000, location 100), I asked Code0 to add tests for it and to connect `npm test` to the test script. It saw that the route already had the limits, so it only touched `server/scripts/testComplaints.js` and `server/package.json`. Its first version only checked the status code, and it improved this by itself so each test also checks that the response names the right field.
- What I verified myself: I limited it to those 2 files and checked with `git status` that nothing in `server/src` changed. I read the diff and ran `npm test` with the backend running: `Result: 21 passed, 0 failed`.
- Final outcome: 6 new checks (3 pairs), 21 in total. `npm test` now runs the API test.

## Known limitations

- The login token is stored in `localStorage`. This is simple, but a script injected into the page (XSS) could read it. A production app should use an httpOnly cookie.
- If the token expires (1 day) while the page is open, the user sees an error but is not sent to the login page automatically.
- Loading and saving states are plain text, with no spinner. There is no retry button.
- No pagination, search, or file upload for complaints.
- No password reset and no email notifications.
- The admin is created only by the seed script. There is no admin management screen.
- CORS is open to all origins, which is fine for local development but should be restricted in production.
- The API test is a plain Node script, not a test framework, and the frontend has no automated tests.
- `npm test` needs the backend to be running and the admin to be seeded first, otherwise the test script cannot log in.

## Possible next steps

- Move to httpOnly cookies and add refresh handling
- Add comments on complaints and image upload
- Add a proper test framework (Jest and Supertest) and React tests
- Route complaints automatically to the right department
