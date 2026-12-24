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
