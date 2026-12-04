import type { NextFunction, Request, Response } from "express";
import { requireRole } from "./rbac.middleware.js";

describe("requireRole", () => {
  it("allows a user whose role is explicitly permitted", () => {
    const req = { auth: { id: 7, role: "ADMIN" } } as Request;
    const next = jest.fn() as NextFunction;

    requireRole("ADMIN")(req, {} as Response, next);

    expect(next).toHaveBeenCalledWith();
  });

  it("rejects a user without an allowed role", () => {
    const req = { auth: { id: 7, role: "ATTENDEE" } } as Request;
    const next = jest.fn() as NextFunction;

    requireRole("ADMIN")(req, {} as Response, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ code: "FORBIDDEN", statusCode: 403 }),
    );
  });

  it("rejects requests without an authenticated user", () => {
    const req = {} as Request;
    const next = jest.fn() as NextFunction;

    requireRole("ADMIN")(req, {} as Response, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ code: "UNAUTHORIZED", statusCode: 401 }),
    );
  });
});
