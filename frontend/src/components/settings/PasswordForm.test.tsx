import { afterEach, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockApi, renderRoute } from "@/components/challenge/test-utils";
import { PasswordForm } from "./PasswordForm";

afterEach(() => vi.restoreAllMocks());

it("checks the repeated password first and explains a wrong current password", async () => {
  const { calls } = mockApi({
    "POST /me/password": () => new Response(JSON.stringify({ error: { code: "VALIDATION", message: "no", fields: { currentPassword: "is not correct" } } }), { status: 400 }),
  });
  renderRoute(<PasswordForm />, { path: "/", url: "/" });
  await userEvent.type(screen.getByLabelText("Current password"), "old-password");
  await userEvent.type(screen.getByLabelText("New password"), "new-password-1");
  await userEvent.type(screen.getByLabelText("Repeat the new password"), "new-password-2");
  await userEvent.click(screen.getByRole("button", { name: "Change password" }));
  expect(screen.getByRole("alert")).toHaveTextContent("not the same");
  expect(calls).toHaveLength(0);

  const repeat = screen.getByLabelText("Repeat the new password");
  await userEvent.clear(repeat);
  await userEvent.type(repeat, "new-password-1");
  await userEvent.click(screen.getByRole("button", { name: "Change password" }));
  expect(await screen.findByText("The current password is not correct.")).toBeInTheDocument();
});
