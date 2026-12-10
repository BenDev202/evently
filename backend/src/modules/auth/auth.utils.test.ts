import {
  createAuthTokens,
  hashPassword,
  hashRefreshToken,
  verifyAccessToken,
  verifyPassword,
  verifyRefreshToken,
} from "./auth.utils.js";
import { loginSchema, registerSchema } from "./auth.types.js";

describe("auth token and password utilities", () => {
  it("hashes passwords and only verifies the matching password", async () => {
    const password = "correct horse battery staple";
    const passwordHash = await hashPassword(password);

    expect(passwordHash).not.toBe(password);
    await expect(verifyPassword(password, passwordHash)).resolves.toBe(true);
    await expect(verifyPassword("incorrect password", passwordHash)).resolves.toBe(false);
  });

  it("separates access and refresh token validation and hashes refresh tokens", () => {
    const user = {
      id: 42,
      fullName: "Event Attendee",
      email: "attendee@example.com",
      role: "ATTENDEE",
      status: "ACTIVE",
    } as const;
    const { tokens } = createAuthTokens(user);

    expect(verifyAccessToken(tokens.accessToken)).toEqual({
      userId: 42,
      role: "ATTENDEE",
    });
    expect(verifyRefreshToken(tokens.refreshToken)).toEqual({ userId: 42 });
    expect(verifyAccessToken(tokens.refreshToken)).toBeNull();
    expect(verifyRefreshToken(tokens.accessToken)).toBeNull();
    expect(hashRefreshToken(tokens.refreshToken)).not.toBe(tokens.refreshToken);
    expect(verifyRefreshToken(`${tokens.refreshToken}tampered`)).toBeNull();
  });
});

describe("registration input validation", () => {
  it("normalizes the email and rejects role escalation and bcrypt-overlong passwords", () => {
    const parsed = registerSchema.safeParse({
      name: " Event Attendee ",
      email: " Attendee@Example.com ",
      password: "a secure password with enough length",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe("Event Attendee");
      expect(parsed.data.email).toBe("attendee@example.com");
    }

    expect(
      registerSchema.safeParse({
        name: "Event Attendee",
        email: "attendee@example.com",
        password: "a secure password with enough length",
        role: "ADMIN",
      }).success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({
        name: "Event Attendee",
        email: "attendee@example.com",
        password: "😀".repeat(20),
      }).success,
    ).toBe(false);
    expect(
      loginSchema.safeParse({
        email: "attendee@example.com",
        password: `${"a".repeat(72)}suffix`,
      }).success,
    ).toBe(false);
  });
});
