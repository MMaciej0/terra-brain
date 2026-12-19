import { createUserSchema } from './users.schemas.js';

describe('createUserSchema', () => {
  const valid = {
    email: 'gecko@example.com',
    name: 'Maciej',
    password: 'twelve chars',
  };

  it('trims and lowercases the email', () => {
    const user = createUserSchema.parse({
      ...valid,
      email: '  Gecko@Example.COM ',
    });

    expect(user.email).toBe('gecko@example.com');
  });

  it('rejects a string that is not an email', () => {
    const result = createUserSchema.safeParse({ ...valid, email: 'gecko' });

    expect(result.success).toBe(false);
  });

  it('trims the name', () => {
    const user = createUserSchema.parse({ ...valid, name: '  Maciej ' });

    expect(user.name).toBe('Maciej');
  });

  it('turns an empty name into null', () => {
    const user = createUserSchema.parse({ ...valid, name: '   ' });

    expect(user.name).toBeNull();
  });

  it('rejects a password shorter than 12 characters', () => {
    const result = createUserSchema.safeParse({
      ...valid,
      password: 'eleven char',
    });

    expect(result.success).toBe(false);
  });

  it('keeps spaces in the password', () => {
    const user = createUserSchema.parse({
      ...valid,
      password: ' twelve chars ',
    });

    expect(user.password).toBe(' twelve chars ');
  });
});
