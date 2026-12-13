# WebSocket for the page, sessions in an HttpOnly cookie

The web page talks to the server over a **WebSocket**: commands go one way, and the light's state and the board's status come back the other way. **HTTP is used only for login and logout.**

Login creates a **session**, stored as a row in Postgres. The browser gets only a random session ID, in an **HttpOnly cookie**. There is no registration. The two users are created by hand with a command on the server.

The reasons:

- **Live updates.** The server pushes every change right away, so each open page shows the same state.
- **JavaScript cannot read the cookie,** so an injected script cannot steal the login.
- **The browser sends the cookie by itself** when it opens the WebSocket.
- **A login can be cancelled at once.** If a phone is lost, deleting its session is enough.

## Considered options

**Polling over HTTP** is simpler, but it adds a delay and many pointless requests. The server already learns about every change from MQTT, so it can push it.

**HTTP for commands, WebSocket for updates** gives every command a natural reply. It was rejected in favour of one channel for everything.

**JWT** needs no session table, but a token cannot easily be cancelled before it expires. Solving that with refresh tokens is too much for two users.

## Security rules

- The cookie is `HttpOnly`, `Secure` and `SameSite=Strict`.
- The server checks the `Origin` header when a WebSocket opens and accepts only its own address. Browsers do not block other sites from trying.
- The session is checked when the WebSocket opens, so logging out or deleting a session must also close its open sockets. Sessions expire, and an expired session closes its sockets too.
- Login attempts are rate limited.
- Passwords are hashed with argon2. The database stores only a hash of the session ID.
- The command that creates a user asks for the password, so it does not end up in the shell history.

## Consequences

- A WebSocket does not answer a message by itself, so every command needs an explicit reply: done, or failed and why.
- "Done" must mean that the board reported the new state, not only that the server sent the command.
- The page has to reconnect by itself, and show clearly when it is disconnected.
- Nginx needs extra settings to pass WebSocket connections through.
