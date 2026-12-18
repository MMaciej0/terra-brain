# WebSocket for the page, sessions in an HttpOnly cookie

The web page talks to the server over a **WebSocket**: commands go one way, and the light's state and the board's status come back the other way. **HTTP is used only for login and logout.**

Login creates a **session**, stored as a row in Postgres. The browser gets only a random session ID, in an **HttpOnly cookie**. There is no registration. The two users are created by hand with a command on the server, and log in with an email and a password. A display name is optional. Emails are not verified while the app is private: sign-up, email verification and password reset come only if it opens to more people.

A session ends after 7 days without use, and after 30 days at the latest, even if it is used every day. A stolen cookie then stops working within a month.

Login and sessions use Nest's first-party **`@nestjs/authentication`** package, with its sessions kept in Postgres through Drizzle. The package protects HTTP routes only: checking the session when a WebSocket opens, and closing sockets, is our own code.

The reasons:

- **Live updates.** The server pushes every change right away, so each open page shows the same state.
- **JavaScript cannot read the cookie,** so an injected script cannot steal the login.
- **The browser sends the cookie by itself** when it opens the WebSocket.
- **A login can be cancelled at once.** If a phone is lost, deleting its session is enough.

## Considered options

**Polling over HTTP** is simpler, but it adds a delay and many pointless requests. The server already learns about every change from MQTT, so it can push it.

**HTTP for commands, WebSocket for updates** gives every command a natural reply. It was rejected in favour of one channel for everything.

**JWT** needs no session table, but a token cannot easily be cancelled before it expires. Solving that with refresh tokens is too much for two users.

**Writing login ourselves** (argon2, our own sessions table and cookie handling) teaches every piece, but leaves more security details to get right, such as equal timing for unknown emails. Nest's package already handles them.

## Security rules

- The cookie is `HttpOnly`, `Secure` and `SameSite=Lax`. The package also refuses a login posted from another site, which covers what `Strict` would add.
- The server checks the `Origin` header when a WebSocket opens and accepts only its own address. Browsers do not block other sites from trying.
- The session is checked when the WebSocket opens, so logging out or deleting a session must also close its open sockets. Sessions expire, and an expired session closes its sockets too.
- Login attempts are rate limited.
- Passwords are hashed with scrypt, the package's built-in hasher. Like argon2, it is slow and memory-hard on purpose. A wrong password and an unknown email take the same time, so nobody can find out which emails have an account. The database stores only a hash of the session ID.
- The command that creates a user asks for the password, so it does not end up in the shell history.

## Consequences

- A WebSocket does not answer a message by itself, so every command needs an explicit reply: done, or failed and why.
- "Done" must mean that the board reported the new state, not only that the server sent the command.
- The page has to reconnect by itself, and show clearly when it is disconnected.
- Nginx needs extra settings to pass WebSocket connections through.
- The package counts only HTTP requests as activity, and the page uses HTTP only to log in and out. The server must count socket use as activity itself, or a session used every day would still end after 7 days.
