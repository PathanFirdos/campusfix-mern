# Code0 usage notes

## Task 1: Dashboard.jsx review
- What I asked Code0: Explain Dashboard.jsx step by step, explain how student and admin views differ, list bugs and improvements, and rate each as important or optional. I told it not to change code.
- What Code0 told me: A correct step by step explanation and 7 suggestions (loading spinner, retry button, loading state on status change, token guard, response validation, and 2 others).
- What I checked myself: I compared the suggestions with my code. The claim "filter does not re-fetch" is wrong (load uses useCallback with filter and token, and I saw the filter work in the browser). The claim "logout does not clear token" is wrong (AuthContext logout removes the token, checked in the code).
- Final result: No code changed. I rejected 2 wrong suggestions. The valid ones are minor, so I listed them in the README as known limitations.
