# Code0 usage notes

## Task 1: Dashboard.jsx review
- What I asked Code0: Explain Dashboard.jsx step by step, explain how student and admin views differ, list bugs and improvements, and rate each as important or optional. I told it not to change code.
- What Code0 told me: A correct step by step explanation and 7 suggestions (loading spinner, retry button, loading state on status change, token guard, response validation, and 2 others).
- What I checked myself: I compared the suggestions with my code. The claim "filter does not re-fetch" is wrong (load uses useCallback with filter and token, and I saw the filter work in the browser). The claim "logout does not clear token" is wrong (AuthContext logout removes the token, checked in the code).
- Final result: No code changed. I rejected 2 wrong suggestions. The valid ones are minor, so I listed them in the README as known limitations.

## Task 2: Authentication (plan-first)
- What I asked Code0: Build a User model, register/login/me routes, JWT middleware (`protect`, `adminOnly`) and mount them in `app.js`. Rules: role is always `student` on register, one generic login error, password hashed and hidden, no new npm packages, only touch `server/src`.
- What Code0 did: It wrote a plan and waited for my approval. After I approved it, it created 4 tasks and wrote the files. It checked only the syntax (`node --check`) because it had no MongoDB available.
- What I checked myself: I read all the files, then ran 9 live API tests. Register returned 500 (`next is not a function`): the `pre('save')` hook used a callback, which Mongoose 9 does not support. I changed it to an `async` hook. A later test found that login without a password returned 500, and I added input validation so it returns 400.
- Final result: Auth works. The lesson: "syntax OK" does not mean "works", so I always test generated code against the real database.
