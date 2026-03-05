# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator. Users describe components in natural language; Claude generates JSX files that are previewed live in a sandboxed iframe via Babel-based JSX transformation and esm.sh CDN imports.

## Commands

```bash
npm run setup          # First-time setup: install deps, generate Prisma client, run migrations
npm run dev            # Start dev server with Turbopack (http://localhost:3000)
npm run build          # Production build
npm run lint           # ESLint
npm run test           # Run all Vitest tests
npm run db:reset       # Reset SQLite database (destructive)
```

Run a single test file:
```bash
npx vitest run src/lib/__tests__/file-system.test.ts
```

The app works without an `ANTHROPIC_API_KEY` — it falls back to a mock provider that returns static components.

## Architecture

### Data Flow

```
User chat → /api/chat (streaming) → Claude with tools
  → str_replace_editor / file_manager tools update VirtualFileSystem
  → FileSystemContext notifies components
  → PreviewFrame re-renders (Babel JSX → import map → iframe srcdoc)
```

### Key Abstractions

**VirtualFileSystem** (`src/lib/file-system.ts`): In-memory file store. No disk I/O. Serializes to/from JSON for database persistence.

**FileSystemContext** (`src/lib/contexts/file-system-context.tsx`): React context wrapping VirtualFileSystem. Exposes a `refreshTrigger` counter that PreviewFrame watches to know when to re-render.

**ChatContext** (`src/lib/contexts/chat-context.tsx`): Wraps Vercel AI SDK's `useChat`. Manages sending messages, streaming, and syncing AI-generated file changes into FileSystemContext.

**JSX Transformer** (`src/lib/transform/jsx-transformer.ts`): Babel standalone transforms JSX to JS, strips CSS imports, builds an import map pointing to `esm.sh` for React packages, and produces a self-contained `srcdoc` string for the preview iframe.

**AI Provider** (`src/lib/provider.ts`): `getLanguageModel()` returns a real Anthropic Claude model (`claude-haiku-4-5`) or `MockLanguageModel` when no API key is present.

**Tools** (`src/lib/tools/`):
- `str-replace.ts`: `str_replace_editor` tool — view, create, str_replace, insert operations on virtual files
- `file-manager.ts`: `file_manager` tool — rename and delete virtual files

**System Prompt** (`src/lib/prompts/generation.tsx`): Instructs Claude to always create `/App.jsx` as the entry point, use Tailwind CSS, and use `@/` for local imports.

### Auth & Persistence

- JWT sessions stored in cookies (7-day expiry), implemented in `src/lib/auth.ts`
- Prisma + SQLite (`prisma/dev.db`): schema defined in `prisma/schema.prisma` — reference it anytime you need to understand the database structure
- Server actions in `src/actions/` for project CRUD and auth

### UI Layout

Three-panel layout in `src/app/[projectId]/main-content.tsx`:
- Left (35%): Chat panel — ChatInterface → MessageList + MessageInput
- Right (65%): Tabs switching between PreviewFrame (iframe) and CodeEditor (Monaco) + FileTree

Path alias `@/` maps to `src/`.

## Code Style

Use comments sparingly. Only comment complex code.

## Testing

Tests use Vitest + React Testing Library + jsdom. Test files live in `__tests__/` subdirectories alongside source. Key test areas: VirtualFileSystem operations, JSX transformer, chat/file-system contexts, and UI components.
