# TOEIC plus (MVP frontend)

A TOEIC practice website: test list, an exam with timer, audio and per-Part navigation, automatic scoring and answer review.
Data comes from local JSON files. There is no backend yet.

## Run it

```bash
cd web
npm install
npm run dev      # http://localhost:3000
npm run lint     # ESLint
npm test         # unit tests (Vitest)
npm run build    # production build
```

## Structure

| Folder | Role |
|---|---|
| `app/` | Routes (pages and layouts). `(main)` uses the sidebar or tab bar, `(auth)` is the login screen, `(exam)` is full screen. The group names do not appear in the URL. |
| `components/` | UI. `layout/` is the app shell, `ui/` holds shared primitives, `exam/` the exam screen, `result/` the result page, `tests/` the test list. |
| `lib/services/testService.ts` | The only data entry point for pages. Today it reads JSON; later it will `fetch` from the API. |
| `lib/exam/` | Pure logic: reducer (session state), scoring, localStorage, time helpers. Has unit tests. |
| `types/test.ts` | Data contract: Test → Part → QuestionGroup → Question → Option/Media. The backend must return exactly these shapes. |
| `data/` | JSON test data. `legacy/part5-sample.json` holds the 8 valid questions extracted from `../sample_test.json`. |

## Adding a new test

1. Create `data/tests/<id>.json` in the same shape as `demo-test-1.json` (no `number` fields; they are assigned automatically).
2. Add a summary to `data/tests/index.json` with `"available": true` and the correct `questionCount`.
3. Register it in `RAW_TESTS` in `lib/services/testService.ts`.
4. Run `npm test`: a test checks that `questionCount` matches the real number of questions.

## Status

**Working:** test list and filter, exam (timer with auto-submit, audio, Part tabs, palette, flags, F5-safe autosave), submit, result page, review, retake, responsive layout.

**UI only:** Hôm nay, Học, Luyện tập, Tiến độ, Tài khoản are marked "Sắp có"; Đăng nhập is a mock page with an inline demo notice (both buttons go to the home page).

**Assumptions:**
- The reference site has no screenshot of the full-test or result screens; their UI follows the style of the vocabulary screen.
- The scaled score is a linear approximation, not the official ETS conversion.
- The Part 1/2/3/7 questions are demo content written for this project; the audio is a placeholder, so option texts are shown.
- Two tabs on the same exam overwrite each other's saved session (last write wins).
- The full test, including the answer key, is sent to the browser. Sub-project 2 should serve exams without answers and score on the server.
- `../sample_test.json` is truncated at question 9; only the 8 valid questions are used.

## Next steps

1. **Deploy the frontend to Vercel:** push to GitHub, Import Project on Vercel, set Root Directory = `web`. No environment variables are needed yet.
2. **Backend (sub-project 2):** Rust + Axum + SQLx + Supabase Postgres. Endpoints `GET /tests` and `GET /tests/:id` return `TestSummary[]` and `Test`. Then change `testService.ts` to `fetch(process.env.API_URL + ...)`. Use a server-only `API_URL` (not `NEXT_PUBLIC_API_URL`); `testService` runs on the server.
   - Axum is a long-running server, which does not fit Vercel's serverless functions. Deploy it to **Railway**, **Fly.io** or **Shuttle** instead.
3. **Login:** Supabase Auth with Google; Axum verifies Supabase's JWT. Save exam history to the database instead of localStorage.
4. Move media (mp3, images) to Supabase Storage.
