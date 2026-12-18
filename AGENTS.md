# AGENTS.md

Rules for the whole repository. Each folder can add its own `AGENTS.md`.

## Comments

Write a comment only when the code can't say it by itself:

- **Not obvious:** something a reader who knows the language and framework conventions would get wrong or try to "fix". Example: `import light  # noqa: F401  (switches the relay off at startup)` in `firmware/src/main.py`.
- **Why, not what:** a business or hardware reason behind a choice. Example: the board status turns `'unknown'` when the broker is lost, because then not even the last will can arrive.
- **Temporary or needs polish later:** hard-coded values, shortcuts, known gaps. Start it with `TODO:` and say what should replace it.

Don't comment what the code already says: what a method does when its name tells it, or standard patterns such as `BehaviorSubject` + `asObservable()`, Nest decorators, or test fakes. When in doubt, leave it out.
