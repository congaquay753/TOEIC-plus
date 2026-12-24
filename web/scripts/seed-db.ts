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
