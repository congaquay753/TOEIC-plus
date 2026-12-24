# Supabase Setup and Cream Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Switch the frontend to a cream and moss colour theme, then create the Supabase tables for tests and seed them from the JSON the frontend already reads.

**Architecture:**
- **Theme:** the colours change in the Tailwind tokens in `web/app/globals.css`. Hardcoded `bg-white` becomes a new `card` token.
- **Database schema:** a single SQLx migration in `backend/migrations/`.
- **Seeding:** a pure function `testToRows` turns a `Test` from `testService` into table rows. A `tsx` script writes those rows to Postgres with `pg` in one transaction.
- **Frontend data source:** the frontend keeps reading JSON.

**Tech Stack:** Next.js 16.5.3, Tailwind 4, Vitest 5.1, Node 24, `pg`, `tsx`, `sqlx-cli` (Rust), Supabase Postgres (Session pooler, region ap-northeast-1).

Spec: `docs/superpowers/specs/2026-12-24-supabase-setup-and-cream-theme-design.md`

## Global Constraints

- **Do not touch the original assets in the repo root:** `1.md`, `sample_test.json`, `sample_audio.mp3`, `Screenshot 2026-12-17 111918.png`, `webUI/`, `mobileUI/`. Do not modify, move, delete or commit them.
- **Never put `DATABASE_URL`, the DB password, or the contents of `.env` in** a committed file, a commit message, a log line or a report.
- **Secrets live only in `.env` at the repository root** (`c:\Users\admin\Desktop\TOEIC\.env`), which `.gitignore` excludes. `.env.example` holds placeholders only.
- **Use the Session pooler, port 5432,** user `postgres.<project-ref>`, host `aws-1-ap-northeast-1.pooler.supabase.com`. Do not use the Direct connection or the Transaction pooler (port 6543).
- **The frontend must keep reading JSON.** Do not change `web/lib/services/testService.ts` behaviour or its exports `getTests(): Promise<TestSummary[]>` and `getTest(id: string): Promise<Test | null>`.
- **Theme token values, exactly:**
  - `--color-page: #f4eee3`
  - `--color-card: #fbf8f1`
  - `--color-line: #e6ddcc`
  - `--color-brand: #2f5a2b`
  - `--color-brand-dark: #1f3d1c`
  - `--color-brand-soft: #e4ecda`
  - `--color-ink: #1f2a1e`
  - `--color-muted: #6b6a5e`
  - Leave `--color-accent: #f97316`, `--color-ok: #10b981` and `--color-bad: #ef4444` unchanged.
- **Expected seed row counts:** `tests=4 parts=5 question_groups=15 questions=18`.
- **Commands run from `web/`** unless stated otherwise. The shell is Git Bash on Windows.
- **Commit message trailer:** end each commit with `Co-Authored-By: <the model that wrote the commit> <noreply@anthropic.com>`.

---

### Task 1: Cream and moss theme

**Files:**
- Modify: `web/app/globals.css` (the `@theme` block)
- Modify (`bg-white` → `bg-card`):
  - `web/app/(auth)/dang-nhap/page.tsx`
  - `web/app/(main)/hoc/page.tsx`
  - `web/app/(main)/luyen-tap/page.tsx`
  - `web/app/(main)/page.tsx`
  - `web/components/exam/AudioPlayer.tsx`
  - `web/components/exam/ExamPlayer.tsx`
  - `web/components/exam/GroupView.tsx`
  - `web/components/exam/OptionList.tsx`
  - `web/components/exam/QuestionCard.tsx`
  - `web/components/exam/QuestionPalette.tsx`
  - `web/components/exam/SubmitDialog.tsx`
  - `web/components/layout/BottomTabBar.tsx`
  - `web/components/layout/MobileHeader.tsx`
  - `web/components/layout/Sidebar.tsx`
  - `web/components/tests/TestList.tsx`
  - `web/components/ui/Button.tsx`
  - `web/components/ui/Card.tsx`
- Modify: `web/components/ui/HeroBanner.tsx` (`to-white` → `to-card`)
- Modify: `web/app/(auth)/dang-nhap/page.tsx` (`bg-cyan-200` → `bg-brand-soft`)

**Interfaces:**
- Produces: the Tailwind colour token `card`, usable as `bg-card`, `to-card` and so on.

- [ ] **Step 1: Replace the `@theme` block in `web/app/globals.css`**

Replace the whole first `@theme { ... }` block with this one. Leave `@theme inline` and `body` as they are.

```css
@theme {
  --color-brand: #2f5a2b;
  --color-brand-dark: #1f3d1c;
  --color-brand-soft: #e4ecda;
  --color-page: #f4eee3;
  --color-card: #fbf8f1;
  --color-line: #e6ddcc;
  --color-accent: #f97316;
  --color-ok: #10b981;
  --color-bad: #ef4444;
  --color-ink: #1f2a1e;
  --color-muted: #6b6a5e;
}
```

- [ ] **Step 2: Swap the hardcoded colours**

Run from `web/`:

```bash
grep -rl "bg-white" app components | xargs sed -i 's/bg-white/bg-card/g'
sed -i 's/to-white/to-card/' components/ui/HeroBanner.tsx
sed -i 's/bg-cyan-200/bg-brand-soft/' "app/(auth)/dang-nhap/page.tsx"
```

Leave `text-white`, `text-white/80`, `text-amber-300` and `bg-black/40` as they are. They sit on dark backgrounds or overlays, which the spec keeps.

- [ ] **Step 3: Verify that no stale colours remain**

Run: `grep -rnE "bg-white|to-white|cyan-|teal-" app components`
Expected: no output, exit code 1.

- [ ] **Step 4: Run tests, lint and build**

Run: `npm test && npm run lint && npm run build`
Expected:
- Vitest reports 34 tests passing.
- ESLint prints no errors.
- `next build` ends with the route table and no errors.

- [ ] **Step 5: Commit**

```bash
git add app components
git commit -m "style: switch to cream and moss colour theme

Co-Authored-By: <model> <noreply@anthropic.com>"
```

---

### Task 2: `testToRows` mapping function

**Files:**
- Create: `web/lib/db/toRows.ts`
- Test: `web/lib/db/toRows.test.ts`

**Interfaces:**
- Consumes:
  - `TestSummary`, `Test`, `Media`, `Option`, `OptionKey`, `PartNumber` and `Skill` from `@/types/test`
  - `getTests` and `getTest` from `@/lib/services/testService` (used in the tests only)
- Produces, from `web/lib/db/toRows.ts` (all are `type` aliases rather than interfaces, so they can be assigned to `Record<string, unknown>`):
  ```ts
  export type TestRow = { id: string; title: string; collection: string; duration_minutes: number; question_count: number; available: boolean; is_demo: boolean; sort_order: number };
  export type PartRow = { test_id: string; part: PartNumber; title: string; skill: Skill };
  export type GroupRow = { test_id: string; id: string; part: PartNumber; position: number; passage: string | null; media: Media | null };
  export type QuestionRow = { test_id: string; id: string; group_id: string; number: number; position: number; prompt: string | null; options: Option[]; correct: OptionKey; explanation: string | null; tag: string | null; media: Media | null };
  export type TestRows = { test: TestRow; parts: PartRow[]; groups: GroupRow[]; questions: QuestionRow[] };
  export function testToRows(summary: TestSummary, test: Test | null, sortOrder: number): TestRows;
  ```

- [ ] **Step 1: Write the failing tests**

Create `web/lib/db/toRows.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { getTest, getTests } from "@/lib/services/testService";
import type { Test, TestSummary } from "@/types/test";
import { testToRows } from "./toRows";

const summary: TestSummary = {
  id: "t1",
  title: "Test 1",
  collection: "Demo",
  durationMinutes: 20,
  questionCount: 3,
  available: true,
};

const test: Test = {
  ...summary,
  demo: true,
  parts: [
    {
      part: 1,
      title: "Mô tả tranh",
      skill: "listening",
      groups: [
        {
          id: "g1",
          media: { audio: "/media/a.mp3", image: "/media/i.png" },
          questions: [{ id: "q1", number: 1, options: [{ key: "A" }, { key: "B" }], correct: "B" }],
        },
      ],
    },
    {
      part: 7,
      title: "Đọc hiểu",
      skill: "reading",
      groups: [
        {
          id: "g2",
          passage: "Read this.",
          questions: [
            { id: "q2", number: 2, prompt: "Why?", options: [{ key: "A", text: "x" }], correct: "A", explanation: "Because.", tag: "detail" },
            { id: "q3", number: 3, prompt: "Who?", options: [{ key: "C", text: "y" }], correct: "C", media: { image: "/media/q.png" } },
          ],
        },
      ],
    },
  ],
};

describe("testToRows", () => {
  it("maps the summary to a tests row", () => {
    expect(testToRows(summary, test, 2).test).toEqual({
      id: "t1",
      title: "Test 1",
      collection: "Demo",
      duration_minutes: 20,
      question_count: 3,
      available: true,
      is_demo: true,
      sort_order: 2,
    });
  });

  it("maps parts in order", () => {
    expect(testToRows(summary, test, 0).parts).toEqual([
      { test_id: "t1", part: 1, title: "Mô tả tranh", skill: "listening" },
      { test_id: "t1", part: 7, title: "Đọc hiểu", skill: "reading" },
    ]);
  });

  it("maps groups with position within the part and null for missing fields", () => {
    expect(testToRows(summary, test, 0).groups).toEqual([
      { test_id: "t1", id: "g1", part: 1, position: 0, passage: null, media: { audio: "/media/a.mp3", image: "/media/i.png" } },
      { test_id: "t1", id: "g2", part: 7, position: 0, passage: "Read this.", media: null },
    ]);
  });

  it("maps questions with group id, position within the group and null for missing fields", () => {
    expect(testToRows(summary, test, 0).questions).toEqual([
      { test_id: "t1", id: "q1", group_id: "g1", number: 1, position: 0, prompt: null, options: [{ key: "A" }, { key: "B" }], correct: "B", explanation: null, tag: null, media: null },
      { test_id: "t1", id: "q2", group_id: "g2", number: 2, position: 0, prompt: "Why?", options: [{ key: "A", text: "x" }], correct: "A", explanation: "Because.", tag: "detail", media: null },
      { test_id: "t1", id: "q3", group_id: "g2", number: 3, position: 1, prompt: "Who?", options: [{ key: "C", text: "y" }], correct: "C", explanation: null, tag: null, media: { image: "/media/q.png" } },
    ]);
  });

  it("gives an unavailable test one tests row and no children", () => {
    const off: TestSummary = { ...summary, id: "t2", available: false, questionCount: 200 };
    const rows = testToRows(off, { ...off, parts: [] }, 1);
    expect(rows.test).toMatchObject({ id: "t2", available: false, is_demo: false, question_count: 200, sort_order: 1 });
    expect(rows.parts).toEqual([]);
    expect(rows.groups).toEqual([]);
    expect(rows.questions).toEqual([]);
    expect(testToRows(off, null, 1).parts).toEqual([]);
  });

  it("produces the expected row counts for the real data", async () => {
    const summaries = await getTests();
    const all = await Promise.all(summaries.map(async (s, i) => testToRows(s, await getTest(s.id), i)));
    expect(all.length).toBe(4);
    expect(all.flatMap((r) => r.parts).length).toBe(5);
    expect(all.flatMap((r) => r.groups).length).toBe(15);
    expect(all.flatMap((r) => r.questions).length).toBe(18);
  });
});
```

- [ ] **Step 2: Run the tests and check they fail**

Run: `npx vitest run lib/db/toRows.test.ts`
Expected: FAIL, because `./toRows` cannot be resolved.

- [ ] **Step 3: Implement `web/lib/db/toRows.ts`**

```ts
// Maps a Test (as testService returns it) to rows for the Postgres tables in
// backend/migrations/0001_create_test_tables.sql. Pure: no database access.
import type { Media, Option, OptionKey, PartNumber, Skill, Test, TestSummary } from "@/types/test";

export type TestRow = {
  id: string;
  title: string;
  collection: string;
  duration_minutes: number;
  question_count: number;
  available: boolean;
  is_demo: boolean;
  sort_order: number;
};

export type PartRow = { test_id: string; part: PartNumber; title: string; skill: Skill };

export type GroupRow = {
  test_id: string;
  id: string;
  part: PartNumber;
  position: number;
  passage: string | null;
  media: Media | null;
};

export type QuestionRow = {
  test_id: string;
  id: string;
  group_id: string;
  number: number;
  position: number;
  prompt: string | null;
  options: Option[];
  correct: OptionKey;
  explanation: string | null;
  tag: string | null;
  media: Media | null;
};

export type TestRows = { test: TestRow; parts: PartRow[]; groups: GroupRow[]; questions: QuestionRow[] };

export function testToRows(summary: TestSummary, test: Test | null, sortOrder: number): TestRows {
  const testId = summary.id;
  const parts = test?.parts ?? [];
  return {
    test: {
      id: testId,
      title: summary.title,
      collection: summary.collection,
      duration_minutes: summary.durationMinutes,
      question_count: summary.questionCount,
      available: summary.available,
      is_demo: test?.demo === true,
      sort_order: sortOrder,
    },
    parts: parts.map((p) => ({ test_id: testId, part: p.part, title: p.title, skill: p.skill })),
    groups: parts.flatMap((p) =>
      p.groups.map((g, position) => ({
        test_id: testId,
        id: g.id,
        part: p.part,
        position,
        passage: g.passage ?? null,
        media: g.media ?? null,
      })),
    ),
    questions: parts.flatMap((p) =>
      p.groups.flatMap((g) =>
        g.questions.map((q, position) => ({
          test_id: testId,
          id: q.id,
          group_id: g.id,
          number: q.number,
          position,
          prompt: q.prompt ?? null,
          options: q.options,
          correct: q.correct,
          explanation: q.explanation ?? null,
          tag: q.tag ?? null,
          media: q.media ?? null,
        })),
      ),
    ),
  };
}
```

- [ ] **Step 4: Run the tests and check they pass**

Run: `npx vitest run lib/db/toRows.test.ts`
Expected: 6 passed.

Run: `npm test`
Expected: 40 passed (34 existing + 6 new).

- [ ] **Step 5: Commit**

```bash
git add lib/db
git commit -m "feat: map tests to database rows

Co-Authored-By: <model> <noreply@anthropic.com>"
```

---

### Task 3: Migration, seed script and DB tooling

**Files:**
- Create: `backend/migrations/0001_create_test_tables.sql`
- Create: `.gitignore` (repo root; there is no root `.gitignore` yet)
- Create: `.env.example` (repo root)
- Create: `web/scripts/seed-db.ts`
- Modify: `web/package.json` (scripts `db:migrate` and `db:seed`; devDependencies `pg`, `@types/pg`, `tsx`)
- Modify: `web/README.md` (new section `## Database (Supabase)`; update `## Status` and `## Next steps`)

**Interfaces:**
- Consumes:
  - `testToRows(summary, test, sortOrder): TestRows` from `@/lib/db/toRows` (Task 2)
  - `getTests` and `getTest` from `@/lib/services/testService`
- Produces: the npm scripts `db:migrate` and `db:seed`, and the four tables.

- [ ] **Step 1: Create `backend/migrations/0001_create_test_tables.sql`**

```sql
-- Tables for TOEIC tests. Applied with `sqlx migrate run` (see web/package.json "db:migrate");
-- the future Axum backend runs the same file through sqlx::migrate!().

create table tests (
  id               text primary key,
  title            text not null,
  collection       text not null,
  duration_minutes int  not null check (duration_minutes > 0),
  question_count   int  not null check (question_count >= 0),
  available        boolean not null default false,
  is_demo          boolean not null default false,
  sort_order       int  not null,
  created_at       timestamptz not null default now()
);

create table parts (
  test_id text not null references tests(id) on delete cascade,
  part    smallint not null check (part between 1 and 7),
  title   text not null,
  skill   text not null check (skill in ('listening', 'reading')),
  primary key (test_id, part)
);

create table question_groups (
  test_id  text not null,
  id       text not null,
  part     smallint not null,
  position int  not null,
  passage  text,
  media    jsonb,
  primary key (test_id, id),
  foreign key (test_id, part) references parts(test_id, part) on delete cascade
);

create table questions (
  test_id     text not null,
  id          text not null,
  group_id    text not null,
  number      int  not null,
  position    int  not null,
  prompt      text,
  options     jsonb not null,
  correct     char(1) not null check (correct in ('A', 'B', 'C', 'D')),
  explanation text,
  tag         text,
  media       jsonb,
  primary key (test_id, id),
  unique (test_id, number),
  foreign key (test_id, group_id) references question_groups(test_id, id) on delete cascade
);

-- Supabase exposes public tables through a REST API callable with the anon key.
-- RLS with no policies blocks that API, so the answer key cannot leak. The database
-- owner (used by the seed script and the backend) is not blocked by RLS.
alter table tests           enable row level security;
alter table parts           enable row level security;
alter table question_groups enable row level security;
alter table questions       enable row level security;
-- sqlx creates its bookkeeping table in the same schema before running this file.
alter table _sqlx_migrations enable row level security;
```

- [ ] **Step 2: Create the root `.gitignore` and `.env.example`**

`.gitignore` (repository root):

```gitignore
# Secrets: DATABASE_URL and Supabase keys. Copy .env.example to .env and fill it in.
.env
```

`.env.example` (repository root):

```dotenv
# Supabase -> Connect -> Connection String -> Session pooler (port 5432).
# Replace <password>; URL-encode characters such as @ # / % : in it.
DATABASE_URL=postgresql://postgres.<project-ref>:<password>@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres

# Public values, used only to check that RLS blocks the REST API.
# Supabase -> Project Settings -> API Keys (anon / publishable key).
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<anon-key>
```

Run from the repo root: `git status --short --ignored .env .env.example`
Expected: `.env.example` is listed as untracked (`??`). `.env` is listed as ignored (`!!`) only if it exists.

- [ ] **Step 3: Install the dependencies and add the npm scripts**

Run from `web/`: `npm install --save-dev pg @types/pg tsx`

Then add these two entries to `"scripts"` in `web/package.json`, after `"test"`:

```json
    "db:migrate": "sqlx migrate run --source ../backend/migrations",
    "db:seed": "tsx --env-file=../.env scripts/seed-db.ts"
```

- [ ] **Step 4: Create `web/scripts/seed-db.ts`**

```ts
// Rebuilds the test tables in Supabase from the JSON the frontend reads.
// Usage (from web/): npm run db:seed   (reads DATABASE_URL from ../.env)
// Safe to re-run: deletes every test and inserts them again in one transaction.
import { Client } from "pg";
import { testToRows } from "@/lib/db/toRows";
import { getTest, getTests } from "@/lib/services/testService";

async function insert(client: Client, table: string, row: Record<string, unknown>): Promise<void> {
  const columns = Object.keys(row);
  // pg would send JS arrays as Postgres arrays, so jsonb values go over as JSON text.
  const values = columns.map((c) => {
    const v = row[c];
    return v !== null && typeof v === "object" ? JSON.stringify(v) : v;
  });
  const placeholders = columns.map((_, i) => `$${i + 1}`);
  await client.query(`insert into ${table} (${columns.join(", ")}) values (${placeholders.join(", ")})`, values);
}

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is not set. Create .env at the repository root from .env.example.");
    process.exit(1);
  }

  const client = new Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
  } catch (err) {
    console.error("Could not connect to the database:", err instanceof Error ? err.message : err);
    console.error("Check that DATABASE_URL is the Session pooler URL (port 5432) and that the password is URL-encoded.");
    process.exit(1);
  }

  try {
    const summaries = await getTests();
    await client.query("begin");
    await client.query("delete from tests");
    for (const [i, summary] of summaries.entries()) {
      const rows = testToRows(summary, await getTest(summary.id), i);
      await insert(client, "tests", rows.test);
      for (const r of rows.parts) await insert(client, "parts", r);
      for (const r of rows.groups) await insert(client, "question_groups", r);
      for (const r of rows.questions) await insert(client, "questions", r);
    }
    await client.query("commit");

    const { rows } = await client.query(
      `select (select count(*) from tests) as tests,
              (select count(*) from parts) as parts,
              (select count(*) from question_groups) as question_groups,
              (select count(*) from questions) as questions`,
    );
    const c = rows[0];
    console.log(`Seeded: tests=${c.tests} parts=${c.parts} question_groups=${c.question_groups} questions=${c.questions}`);
  } catch (err) {
    await client.query("rollback").catch(() => {});
    console.error("Seed failed, rolled back:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

main();
```

- [ ] **Step 5: Check the missing-env path without a database**

Run from `web/`: `DATABASE_URL= npx tsx scripts/seed-db.ts; echo "exit=$?"`
Expected: `DATABASE_URL is not set. Create .env at the repository root from .env.example.` followed by `exit=1`.

This check runs `tsx` directly, without `--env-file`. A real `.env`, if one exists, is not loaded, so the check is the same on every machine.

- [ ] **Step 6: Install `sqlx-cli`**

Run: `cargo install sqlx-cli --no-default-features --features rustls,postgres` (allow up to 10 minutes)
Then run: `sqlx --version`
Expected: `sqlx-cli 0.x.y`. Record the exact version in the report.

- [ ] **Step 7: Update `web/README.md`**

Add this section before `## Status`:

````markdown
## Database (Supabase)

The tests also live in a Supabase Postgres database, so the future Rust/Axum backend can serve them. The frontend still reads JSON; the database is a copy built from that JSON.

One-time setup:

1. Install the migration tool: `cargo install sqlx-cli --no-default-features --features rustls,postgres`
2. Copy `.env.example` (repository root) to `.env` and fill it in:
   - `DATABASE_URL`: Supabase → **Connect** → Connection String → **Session pooler** (port 5432). Put your DB password in it. If the password contains `@ # / % :`, URL-encode those characters (or reset the password to letters and digits only).
   - `SUPABASE_URL` and `SUPABASE_ANON_KEY`: Supabase → Project Settings → API Keys. Public; used only to check that the REST API is locked.
   - `.env` is git-ignored. Never commit it or paste it anywhere.

Then, from `web/`:

```bash
npm run db:migrate   # create/update tables (backend/migrations); safe to re-run
npm run db:seed      # wipe and reload all tests from data/tests/*.json; safe to re-run
```

`db:seed` prints `tests=4 parts=5 question_groups=15 questions=18` for the current data.

Row Level Security is on with no policies, so Supabase's public REST API returns nothing (the answer key is in `questions.correct`). The seed script and the future backend connect as the database owner and are not affected.
````

In `## Status`, add the line: `- Supabase: tables and seed script ready; the app does not read from the database yet.`

In `## Next steps`, if a line describes creating Supabase tables, replace it with: `- Rust/Axum API reading from Supabase (reuse backend/migrations via sqlx::migrate!()), then switch testService to fetch from it.`

- [ ] **Step 8: Run typecheck, lint, tests and build**

Run from `web/`: `npx tsc --noEmit && npm run lint && npm test && npm run build`
Expected:
- `tsc` and `lint` print no errors.
- Vitest reports 40 passed.
- The build succeeds.

- [ ] **Step 9: Commit**

From the repository root:

```bash
git add backend/migrations/0001_create_test_tables.sql .gitignore .env.example web/scripts/seed-db.ts web/package.json web/package-lock.json web/README.md
git status --short   # confirm .env and the root assets are NOT staged
git commit -m "feat: add Supabase migration and seed script

Co-Authored-By: <model> <noreply@anthropic.com>"
```

---

### Task 4: Run against Supabase and verify the deploy (controller and user, not a subagent)

This task needs the user's password in `.env`, so the controller runs it in the main session.

- [ ] **Step 1: Create `.env`**

From the repository root, if `.env` does not exist: `cp .env.example .env`. Ask the user to open `.env` and fill in `DATABASE_URL`, `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Never print the file.

- [ ] **Step 2: Run the migration twice**

Run from `web/`: `npm run db:migrate`
Expected: `Applied 1/migrate create test tables`.

Run it again.
Expected: no new migrations applied, exit code 0.

- [ ] **Step 3: Run the seed twice**

Run from `web/`: `npm run db:seed`, twice.
Expected, both times: `Seeded: tests=4 parts=5 question_groups=15 questions=18`.

- [ ] **Step 4: Check that RLS blocks the public API**

From the repository root, without echoing the keys:

```bash
set -a; . ./.env; set +a
curl -s "$SUPABASE_URL/rest/v1/questions?select=id,correct" -H "apikey: $SUPABASE_ANON_KEY" -H "Authorization: Bearer $SUPABASE_ANON_KEY"; echo
```

Expected: `[]`. An error body that returns no rows (for example a permission error) also passes. Any JSON containing `"correct"` fails.

Some newer Supabase projects issue `sb_publishable_...` keys instead of anon keys. These are not JWTs. If `Authorization: Bearer` is rejected for such a key, retry with only the `apikey` header.

- [ ] **Step 5: Push and check Vercel**

Run: `git push origin master`

Wait for the deploy, about 1–2 minutes, then check the status codes:

```bash
for p in / /de-thi /de-thi/demo-test-1/lam-bai /de-thi/demo-test-1/ket-qua /de-thi/abc/lam-bai /media/sample_audio.mp3; do printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' https://toeic-plus-three.vercel.app$p)" "$p"; done
curl -s https://toeic-plus-three.vercel.app/ | grep -o 'f4eee3\|fbf8f1' | sort -u
```

Expected:
- 200 for every path except `/de-thi/abc/lam-bai`, which returns 404.
- The CSS check finds the new colours. If they are not inlined in the HTML, fetch the linked `/_next/static/...css` file and grep that instead.

The user checks the look in the browser.
