import { randomUUID } from 'node:crypto';
import {
  AuthenticationStorage,
  type SessionRecord,
} from '@nestjs/authentication';
import { useTestDatabase } from '../../test/integration/test-database.js';
import { users } from '../users/users.table.js';
import { DrizzleSessionStore } from './drizzle-session.store.js';

const at = (ms: number) => new Date(Date.UTC(2026, 0, 1) + ms);

describe('DrizzleSessionStore', () => {
  const db = useTestDatabase();
  const storage = new AuthenticationStorage();
  const store = new DrizzleSessionStore(db, storage);

  let userId: string;

  const createUser = async (email: string) => {
    const [user] = await db
      .insert(users)
      .values({ email, password_hash: 'hash' })
      .returning();
    return String(user.id);
  };

  beforeEach(async () => {
    userId = await createUser('gecko@test.pl');
  });

  const session = (overrides: Partial<SessionRecord> = {}): SessionRecord => ({
    id: randomUUID(),
    userId,
    createdAt: at(0),
    expiresAt: at(60_000),
    lastActiveAt: at(0),
    ...overrides,
  });

  it('registers itself as the session store', () => {
    expect(storage.sessions).toBe(store);
  });

  describe('getSession', () => {
    it('returns a saved session with every field', async () => {
      const newSession = session();
      await store.createSession(newSession);

      expect(await store.getSession(newSession.id)).toEqual(newSession);
    });

    it('returns undefined for an unknown id', async () => {
      expect(await store.getSession('unknown')).toBeUndefined();
    });
  });

  describe('createSession', () => {
    const signInAt2s = () =>
      store.createSession(
        session({ createdAt: at(2_000), lastActiveAt: at(2_000) }),
      );

    it('deletes sessions past their expiry', async () => {
      const expired = session({ expiresAt: at(1_000) });
      await store.createSession(expired);

      await signInAt2s();

      expect(await store.getSession(expired.id)).toBeUndefined();
    });

    it('keeps sessions that have not expired yet', async () => {
      const valid = session({ expiresAt: at(60_000) });
      await store.createSession(valid);

      await signInAt2s();

      expect(await store.getSession(valid.id)).toEqual(valid);
    });
  });

  describe('touchSession', () => {
    it('moves lastActiveAt forward', async () => {
      const current = session();
      await store.createSession(current);

      await store.touchSession(current.id, at(1_000));

      const touched = await store.getSession(current.id);
      expect(touched?.lastActiveAt).toEqual(at(1_000));
    });

    it('never moves lastActiveAt back', async () => {
      const current = session();
      await store.createSession(current);

      await store.touchSession(current.id, at(5_000));
      await store.touchSession(current.id, at(1_000));

      const touched = await store.getSession(current.id);
      expect(touched?.lastActiveAt).toEqual(at(5_000));
    });

    it('does not bring back a deleted session', async () => {
      const current = session();
      await store.createSession(current);
      await store.deleteSession(current.id);

      await store.touchSession(current.id, at(1_000));

      expect(await store.getSession(current.id)).toBeUndefined();
    });
  });

  describe('deleteSession', () => {
    it('resolves true when it deleted the session', async () => {
      const current = session();
      await store.createSession(current);

      expect(await store.deleteSession(current.id)).toBe(true);
      expect(await store.getSession(current.id)).toBeUndefined();
    });

    it('resolves false when the session is already gone', async () => {
      const current = session();
      await store.createSession(current);
      await store.deleteSession(current.id);

      expect(await store.deleteSession(current.id)).toBe(false);
    });
  });

  describe('listUserSessions', () => {
    it("returns only the user's sessions", async () => {
      const phone = session();
      const laptop = session();
      const otherUsers = session({ userId: await createUser('other@test.pl') });
      for (const record of [phone, laptop, otherUsers]) {
        await store.createSession(record);
      }

      const listed = await store.listUserSessions(userId);

      expect(listed).toHaveLength(2);
      expect(listed).toEqual(expect.arrayContaining([phone, laptop]));
    });

    it('returns an empty list for a user without sessions', async () => {
      expect(await store.listUserSessions(userId)).toEqual([]);
    });
  });

  describe('deleteUserSessions', () => {
    it("deletes the user's sessions and leaves other users' alone", async () => {
      const own = session();
      const otherUsers = session({ userId: await createUser('other@test.pl') });
      await store.createSession(own);
      await store.createSession(otherUsers);

      await store.deleteUserSessions(userId);

      expect(await store.listUserSessions(userId)).toEqual([]);
      expect(await store.getSession(otherUsers.id)).toEqual(otherUsers);
    });
  });

  it("deletes the user's sessions when the user is deleted", async () => {
    const current = session();
    await store.createSession(current);

    await db.delete(users);

    expect(await store.getSession(current.id)).toBeUndefined();
  });
});
