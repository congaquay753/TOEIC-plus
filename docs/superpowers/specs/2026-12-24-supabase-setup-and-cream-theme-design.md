# TOEIC plus, phase 2: Supabase setup and cream theme

Date: 2026-12-24
Status: approved in brainstorming, awaiting written-spec review

## Goal

Get the infrastructure ready for the later backend work, and apply a warmer colour theme to the frontend.

1. **Supabase database.** Create the tables that hold tests, then load the demo test data into them from the JSON the frontend already uses.
2. **Cream theme.** Replace the cool white/teal look with cream backgrounds and a moss-green primary, based on the user's reference screenshot.

The frontend keeps reading JSON in this phase. Nothing in the deployed app talks to Supabase yet.

## Already done (not part of this work)

- The frontend is deployed on Vercel at https://toeic-plus-three.vercel.app/. Vercel is connected to the GitHub repo `congaquay753/TOEIC-plus` with Root Directory `web`, so every push to `master` redeploys it.
- Vercel needs no environment variables in this phase.
- The user has created a Supabase project. It is in region `ap-northeast-1` (Tokyo) and is reached through the Session pooler, port 5432, user `postgres.<project-ref>`.

## Out of scope

- The Rust/Axum API. Only `backend/migrations/` is created now, with no Rust code.
- Switching the frontend to read from the database.
- Authentication, saving exam history, and moving media files to Supabase Storage.
- A dark mode or a theme switcher.

## Part A: Database

### Schema

`backend/migrations/0001_create_test_tables.sql` is a SQLx migration. Later, the Axum backend will run the same file through `sqlx::migrate!()`.

```sql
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

alter table tests           enable row level security;
alter table parts           enable row level security;
alter table question_groups enable row level security;
alter table questions       enable row level security;
alter table _sqlx_migrations enable row level security; -- sqlx's own bookkeeping table, also in public
```

**Why the schema looks like this:**

- **Composite keys `(test_id, id)`.** The existing ids, such as `p5-001`, are only unique inside one test. With composite keys, a second test can reuse the same ids.
- **`question_count` is stored, not computed.** Tests marked "Chưa có dữ liệu" have a count (for example 200) but no rows in `questions`.
- **`on delete cascade` all the way down.** Deleting a row from `tests` removes its parts, groups and questions, so the seed can wipe a test and rebuild it in one statement.
- **`options` and `media` are JSONB.** These are small values that are only ever read together with their question. `options` is the `Option[]` array (`[{"key":"A","text":"..."}]`). `media` is the `Media` object (`{"audio": "...", "image": "..."}`), or SQL `NULL` when the question or group has no media.
- **`position` columns.** They keep the original order of groups inside a part and of questions inside a group. `parts` are ordered by `part`, and `tests` by `sort_order`, which is the item's index in `index.json`.
- **RLS is on, with no policies.** Supabase serves every public table through a REST API that anyone holding the `anon` key can call. With RLS on and no policies, that API returns nothing, so the answer key in `questions.correct` cannot leak. The seed script, and later the Axum backend, connect as the database owner through the Postgres connection string, and the owner is not blocked by RLS.

### Field mapping (from the frontend types in `web/types/test.ts`)

| DB column | Source |
|---|---|
| `tests.*` | the test's `TestSummary` entry in `getTests()`: `durationMinutes` → `duration_minutes`, `questionCount` → `question_count`; `is_demo` = `Test.demo === true`; `sort_order` = index in `getTests()` |
| `parts.*` | `Test.parts[i]`: `part`, `title`, `skill` |
| `question_groups.*` | `Part.groups[j]`: `id`, `passage ?? null`, `media ?? null`; `part` = the parent part number; `position` = `j` |
| `questions.*` | `QuestionGroup.questions[k]`: `id`, `number`, `prompt ?? null`, `options`, `correct`, `explanation ?? null`, `tag ?? null`, `media ?? null`; `group_id` = the parent group id; `position` = `k` |

A test with `available: false` gets one `tests` row and no rows in the other tables.

### Connection and secrets

- There is one secret file: **`.env` at the repository root**. It holds:
  - `DATABASE_URL=postgresql://postgres.<ref>:<password>@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres`, which is secret;
  - `SUPABASE_URL=https://<ref>.supabase.co` and `SUPABASE_ANON_KEY=...`, which are public values used only for the RLS check in "Done when" step 4.
- The root `.gitignore` lists `.env`. A committed `.env.example` shows the format with placeholder values.
- Use the Session pooler (port 5432). Do not use:
  - the Direct connection, which is IPv6-only;
  - the Transaction pooler (port 6543), which does not support the prepared statements SQLx uses.
- Characters such as `@ # / % :` in the password must be URL-encoded. The README tells the user this.
- The connection uses SSL. The `pg` client is created with `ssl: { rejectUnauthorized: false }`, which encrypts the connection without checking Supabase's certificate chain. Verifying the certificate properly is deferred to the backend phase.
- The password is never pasted into chat, logs or committed files. The user types it into `.env`.

### Seed

These files live in `web/` so they can reuse the frontend's `testService`:

```
web/lib/db/toRows.ts       pure: testToRows(summary, test, sortOrder) -> TestRows
web/lib/db/toRows.test.ts  Vitest, no database
web/scripts/seed-db.ts     reads getTests()/getTest(), calls testToRows, writes with pg
```

```ts
interface TestRows {
  test: TestRow;
  parts: PartRow[];
  groups: GroupRow[];
  questions: QuestionRow[];
}
```

`testToRows` takes the summary and either a full `Test` or `null`. It passes `null` for tests that are unavailable or that `getTest` cannot find.

**How the seed script works:**

1. **Read the connection string.** The script reads `DATABASE_URL`. If it is missing, the script exits with code 1 and prints: create `.env` at the repository root from `.env.example`.
2. **Rebuild the tables in one transaction.**
   1. `BEGIN`.
   2. `delete from tests`. The cascades clear the other three tables.
   3. Insert every test from `getTests()`, in order.
   4. `COMMIT`.
   - On any error, `ROLLBACK`, print the error, and exit with code 1.
   - If the error is a connection error, also suggest checking that the URL is the Session pooler one and that the password is URL-encoded.
3. **Print row counts.** After a successful commit, the script prints one line per table, for example `tests=4 parts=… question_groups=… questions=18`. The exact numbers come from the data, and the plan pins them.
4. **Re-running gives the same result.** Running the seed again produces exactly the same rows.

**npm scripts in `web/package.json`:**

- `db:migrate`: `sqlx migrate run --source ../backend/migrations`. SQLx finds `DATABASE_URL` in the root `.env`, because it looks in parent directories.
- `db:seed`: `tsx --env-file=../.env scripts/seed-db.ts`.

**New dependencies:**

- devDependencies `pg`, `@types/pg` and `tsx`.
- `sqlx-cli`, installed with `cargo install sqlx-cli --no-default-features --features rustls,postgres`. This is a machine install, so the README documents it.

## Part B: Cream theme

All colours live in the theme tokens in `web/app/globals.css`. The only exception is card backgrounds, which use `bg-white` directly in 20 places. The change:

| Token | Old | New |
|---|---|---|
| `--color-page` | `#f5f8f7` | `#f4eee3` (cream page background) |
| `--color-card` | *(new)* | `#fbf8f1` (ivory card background) |
| `--color-line` | `#e3ece9` | `#e6ddcc` (beige border) |
| `--color-brand` | `#0f766e` | `#2f5a2b` (moss green) |
| `--color-brand-dark` | `#134e4a` | `#1f3d1c` (deep moss, for dark banners) |
| `--color-brand-soft` | `#e6f2ef` | `#e4ecda` (pale moss, for selected chips and tabs) |
| `--color-ink` | `#0f1f1c` | `#1f2a1e` (warm near-black) |
| `--color-muted` | `#5b6b67` | `#6b6a5e` (warm grey) |

`--color-accent`, `--color-ok` and `--color-bad` do not change.

**Code changes:**

- Every `bg-white` in `web/app` and `web/components` becomes `bg-card`.
- The light `HeroBanner` gradient goes `from-brand-soft to-card` instead of `to-white`.
- The login page's illustration panel changes from `bg-cyan-200` to `bg-brand-soft`.
- `text-white` on brand-coloured backgrounds stays as it is. White on `#2f5a2b` has a contrast ratio above 7:1.
- The `bg-black/40` dialog overlays stay as they are.

**Checking it:**

- `npm run build`, `npm run lint` and `npm test` all pass.
- `grep -rn "bg-white\|cyan-\|teal-" web/app web/components` returns nothing.
- The user checks the result visually in the browser.

## Who does what

- **The user:** fills in the password and the anon key in the root `.env`. The project is already created.
- **Implementation:**
  - everything else in Parts A and B;
  - installing `sqlx-cli`;
  - README updates: the database setup steps, what each npm script does, and the URL-encoding note.

## Done when

1. `npm test` passes, including the new `toRows` tests. `npm run lint` and `npm run build` are clean.
2. `npm run db:migrate` creates the four tables. A second run applies nothing.
3. `npm run db:seed` prints the expected row counts. A second run prints the same counts.
4. Calling the Supabase REST API with the `anon` key (`GET /rest/v1/questions?select=*`) returns an empty array. This proves RLS is blocking the public API.
5. After the theme commit is pushed to `master`, the Vercel site shows the cream and moss theme, and all routes still return the same status codes as before.

Steps 2–4 need the password in `.env`. If the password is not there yet, the database code ships with steps 2–4 marked as not yet run, never as passed.
