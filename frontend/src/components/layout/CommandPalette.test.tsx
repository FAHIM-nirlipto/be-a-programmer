import { afterEach, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Code2, Map } from "lucide-react";
import { CommandPalette } from "./CommandPalette";

afterEach(() => vi.restoreAllMocks());

it("finds pages, paths and search hits, and opens the highlighted one with the keyboard", async () => {
  Element.prototype.scrollIntoView = () => {};
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const body = String(input).includes("/search")
      ? [{ type: "LESSON", id: "chain-hashing", title: "Hashing blocks", context: "Blockchain", link: "/learn/chain-hashing" }]
      : [{ id: "blockchain", title: "Blockchain Developer", icon: "blocks" }];
    return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });
  });
  const pages = [
    { to: "/roadmaps", title: "Roadmaps", icon: Map },
    { to: "/playground", title: "Code Playground", icon: Code2 },
  ];
  const onOpenChange = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <CommandPalette open onOpenChange={onOpenChange} pages={pages} />
        <Routes>
          <Route path="/learn/chain-hashing" element={<p>lesson opened</p>} />
          <Route path="*" element={null} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  const box = screen.getByRole("combobox");
  expect(screen.getAllByRole("option").length).toBeGreaterThanOrEqual(2);
  await userEvent.type(box, "block");
  expect(await screen.findByText("Hashing blocks")).toBeInTheDocument();
  expect(screen.getByText("Blockchain Developer")).toBeInTheDocument();
  expect(screen.queryByText("Roadmaps")).not.toBeInTheDocument();
  await userEvent.keyboard("{ArrowDown}{Enter}");
  expect(await screen.findByText("lesson opened")).toBeInTheDocument();
  expect(onOpenChange).toHaveBeenCalledWith(false);
});
