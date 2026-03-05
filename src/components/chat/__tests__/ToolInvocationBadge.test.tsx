import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge } from "../ToolInvocationBadge";

afterEach(() => {
  cleanup();
});

function makeInvocation(
  toolName: string,
  args: { command?: string; path?: string; new_path?: string },
  state: string = "result",
  result: unknown = "Success"
) {
  return { toolName, args, state, result };
}

test("str_replace_editor create shows Creating <filename>", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "/App.jsx" })}
    />
  );
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("str_replace_editor create done shows green dot", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "/App.jsx" })}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
});

test("str_replace_editor str_replace shows Editing <filename>", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "str_replace", path: "/src/Card.tsx" })}
    />
  );
  expect(screen.getByText("Editing Card.tsx")).toBeDefined();
});

test("str_replace_editor str_replace in-progress shows spinner", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "str_replace", path: "/Card.tsx" }, "streaming", null)}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
});

test("str_replace_editor insert shows Editing <filename>", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "insert", path: "/App.jsx" })}
    />
  );
  expect(screen.getByText("Editing App.jsx")).toBeDefined();
});

test("str_replace_editor view shows Reading <filename>", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "view", path: "/App.jsx" })}
    />
  );
  expect(screen.getByText("Reading App.jsx")).toBeDefined();
});

test("file_manager rename shows Renaming <filename>", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("file_manager", { command: "rename", path: "/OldName.tsx", new_path: "/NewName.tsx" })}
    />
  );
  expect(screen.getByText("Renaming OldName.tsx")).toBeDefined();
});

test("file_manager delete shows Deleting <filename>", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("file_manager", { command: "delete", path: "/App.jsx" })}
    />
  );
  expect(screen.getByText("Deleting App.jsx")).toBeDefined();
});

test("unknown tool falls back to tool name", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("some_unknown_tool", {})}
    />
  );
  expect(screen.getByText("some_unknown_tool")).toBeDefined();
});
