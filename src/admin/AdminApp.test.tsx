import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AdminApp from "./AdminApp";

afterEach(() => {
  vi.unstubAllGlobals();
});

function response(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe("admin portal", () => {
  it("signs in through the API and opens the protected dashboard", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(response(401, { error: { message: "Sign in required." } }))
      .mockResolvedValueOnce(response(200, {
        data: {
          token: "session-token",
          user: { id: "admin-1", email: "admin@example.com", name: "HSD Admin", role: "SUPER_ADMIN" },
        },
      }))
      .mockResolvedValueOnce(response(200, {
        data: {
          totalMembers: 3,
          totalDonations: 2,
          successfulDonations: 1,
          pendingDonations: 1,
          upcomingEvents: 1,
          galleryImages: 0,
          raisedPaise: 50000,
          recentMembers: [],
          recentDonations: [],
        },
      }));
    vi.stubGlobal("fetch", fetchMock);

    render(<AdminApp />);
    fireEvent.change(await screen.findByLabelText("Email address"), { target: { value: "admin@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "a-secure-password" } });
    fireEvent.click(screen.getByRole("button", { name: /sign in securely/i }));

    expect(await screen.findByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(await screen.findByText("Total members")).toBeInTheDocument();
    expect(fetchMock.mock.calls[1][1]).toMatchObject({
      method: "POST",
      credentials: "same-origin",
    });
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({
      email: "admin@example.com",
      password: "a-secure-password",
    });
  });
});
