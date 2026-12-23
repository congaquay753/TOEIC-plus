# TOEIC plus — MVP Frontend Design

Ngày: 2026-12-23 · Trạng thái: đã duyệt qua brainstorming

## 1. Mục tiêu & phạm vi

Website luyện thi TOEIC tên **TOEIC plus** (slogan: "Luyện thi TOEIC 4 kỹ năng"), bố cục và trải nghiệm theo các screenshot trong `webUI/` và `mobileUI/`. Không dùng tên, logo hay mascot của website tham chiếu.

**Sub-project 1 (spec này):** frontend Next.js + TypeScript + Tailwind, dữ liệu đề đọc từ JSON qua một lớp service.

**Sub-project 2 (sau):** backend Rust/Axum/SQLx + Supabase PostgreSQL. Backend trả dữ liệu đúng các kiểu trong `types/test.ts`; frontend chỉ thay phần cài đặt của `testService`.

### Ngoài phạm vi
Backend, Supabase, đăng nhập thật (để sang sub-project 2, làm cùng phần lưu lịch sử thi; dự kiến Supabase Auth + Google, Axum xác minh JWT), chức năng thật của Học/Luyện tập/Tiến độ/Tài khoản, đa ngôn ngữ (không có nút EN), dark mode, deploy.

## 2. Tài nguyên có sẵn

| File | Dùng cho | Ghi chú |
|---|---|---|
| `webUI/*.png` (7), `mobileUI/*.jpg` (7) | Tham chiếu UI | Không có screenshot màn thi thử 200 câu hay trang kết quả |
| `sample_audio.mp3` (MP3 64kbps, ~6.4MB) | Audio cho Part 1–3 | Sao chép vào `web/public/media/` |
| `Screenshot 2026-12-17 111918.png` (627×563, hổ cam) | Mascot TOEIC plus, ảnh minh họa banner, ảnh Part 1 | Sao chép vào `web/public/media/` |
| `sample_test.json` | 8 câu Part 5 | File bị cắt ở câu `p5-009` nên không parse được. Giữ nguyên file gốc; 8 câu hợp lệ được chép vào `web/data/legacy/part5-sample.json` |

## 3. Route

| Route | Trang | Trạng thái |
|---|---|---|
| `/` | Hôm nay | UI tĩnh, giống screenshot |
| `/hoc`, `/luyen-tap`, `/tien-do`, `/tai-khoan` | Các trang phụ | UI tĩnh; nút chưa chạy có nhãn "Sắp có" |
| `/dang-nhap` | Đăng nhập | UI tĩnh, không dùng app shell; cả hai nút đều dẫn về `/` |
| `/de-thi` | Danh sách đề, có lọc theo collection | Chạy thật |
| `/de-thi/[testId]/lam-bai` | Làm bài | Chạy thật, layout tối giản |
| `/de-thi/[testId]/ket-qua` | Kết quả và review | Chạy thật |

## 4. Cấu trúc thư mục

```
TOEIC/
  (tài nguyên gốc, không sửa)
  docs/superpowers/specs/
  web/
    app/
      (main)/layout.tsx              AppShell: sidebar trên desktop, header + tab bar dưới trên mobile
      (main)/page.tsx                Hôm nay
      (main)/hoc|luyen-tap|tien-do|tai-khoan/page.tsx
      (main)/de-thi/page.tsx
      (auth)/dang-nhap/page.tsx
      (exam)/de-thi/[testId]/lam-bai/page.tsx
      (exam)/de-thi/[testId]/ket-qua/page.tsx
      not-found.tsx
    components/
      layout/  Sidebar, MobileHeader, BottomTabBar, navItems.ts, Logo
      ui/      Button, Card, Badge, ComingSoon
      exam/    ExamPlayer, QuestionCard, OptionList, QuestionPalette, AudioPlayer, Timer, PartTabs, SubmitDialog
      result/  ScoreSummary, PartBreakdown, ReviewList
    lib/
      services/testService.ts
      services/adapters/legacyPart5.ts
      exam/examReducer.ts, scoring.ts, storage.ts, session.ts, questions.ts, time.ts
    types/test.ts
    data/tests/index.json            danh sách TestSummary
    data/tests/demo-test-1.json
    data/legacy/part5-sample.json
    public/media/sample_audio.mp3, mascot.png
```

## 5. Data model (`types/test.ts`)

```ts
type OptionKey = "A" | "B" | "C" | "D";
interface Media { audio?: string; image?: string }
interface Option { key: OptionKey; text?: string }
interface Question {
  id: string; number: number; prompt?: string;
  options: Option[];            // 3 (Part 2) hoặc 4 đáp án
  correct: OptionKey; explanation?: string; tag?: string; media?: Media;
}
interface QuestionGroup { id: string; media?: Media; passage?: string; questions: Question[] }
interface Part {
  part: 1|2|3|4|5|6|7; title: string;
  skill: "listening" | "reading"; groups: QuestionGroup[];
}
interface TestSummary {
  id: string; title: string; collection: string;
  durationMinutes: number; questionCount: number; available: boolean;
}
interface Test extends TestSummary { parts: Part[]; demo?: boolean }
```

- Part 5: mỗi group chứa đúng 1 câu.
- Adapter Part 5: `options{A..D}` → `Option[]`, `correct_option` → `correct`, `grammar_tag` → `tag`, `question` → `prompt`, `number` đánh theo thứ tự trong đề.
- `demo-test-1.json` (`demo: true`, 18 câu, 20 phút): Part 1 ×2 (ảnh hổ + audio), Part 2 ×3 (3 đáp án, audio), Part 3 ×3 (1 group, audio), Part 5 ×8 (lấy từ adapter khi load), Part 7 ×2 (1 passage). Câu Part 1/2/3/7 do mình tự viết.
- Mục Part 5 trong file demo được đánh dấu `"source": "legacy-part5"`. Service ghép 8 câu đã adapt vào chỗ đó khi load.
- `index.json` thêm 3 đề chỉ có metadata (`available: false`).

### Service

```ts
getTests(): Promise<TestSummary[]>
getTest(id: string): Promise<Test | null>
```
Hàm chạy trên server, import JSON. Trả về Promise để sau này thay bằng `fetch(API_URL)` mà không phải sửa chỗ gọi.

## 6. Phiên làm bài

`ExamPlayer` (client, render trong `ClientOnly`) dùng `useReducer(examReducer, test, initExamState)`:

```ts
interface ExamState {
  testId: string; answers: Record<string, OptionKey>; flagged: string[];
  groupIndex: number; startedAt: number; durationSec: number;
  status: "in_progress" | "submitted";
}
```
Action: `SELECT`, `TOGGLE_FLAG`, `GO_TO_GROUP`, `NEXT`, `PREV`, `SUBMIT`, `RESET`.

- Lưu vào `localStorage` key `exam:{testId}`, kèm `version: 1`. Nếu dữ liệu đọc ra hỏng hoặc lệch version thì bỏ qua và tạo phiên mới.
- Thời gian còn lại = `startedAt + durationSec − now`, nên reload xong vẫn đúng. Còn 5 phút thì timer chuyển màu cam; hết giờ thì tự nộp.
- Mỗi lần hiển thị một group. Nút Trước/Sau đi theo group. `PartTabs` nhảy tới group đầu của Part đó.
- Màu trạng thái trên palette: chưa làm (xám), đã chọn (teal), đánh dấu (cam), đang xem (viền đậm). Desktop: palette ở cột phải. Mobile: palette mở thành ngăn kéo; nút Trước/Sau dính ở đáy.
- AudioPlayer bọc thẻ `<audio>` trình duyệt: play/pause, thanh thời gian, tốc độ phát 0.75/1/1.25x. Được tua tự do.
- Nộp bài: hộp xác nhận ghi số câu chưa làm. Kết quả lưu vào `result:{testId}` (gồm answers và submittedAt), rồi chuyển tới `/ket-qua`.

## 7. Chấm điểm (`lib/exam/scoring.ts`)

`scoreTest(test, answers)` trả về:
- `correct`, `wrong`, `blank`, `total`
- Theo skill: số đúng / tổng, điểm quy đổi `round5(đúng / tổng × 495)`; nếu skill không có câu nào thì điểm = 0
- `total score` = listening + reading (thang 990)
- `byPart[]`: đúng / tổng cho từng Part

Điểm quy đổi là **xấp xỉ tuyến tính**, không phải bảng quy đổi của ETS. Trang kết quả ghi chú điều này.

## 8. Trang kết quả

ScoreSummary (tổng điểm, Listening, Reading, đúng/sai/bỏ trống), PartBreakdown và ReviewList (mỗi câu ghi đáp án đã chọn, đáp án đúng, giải thích; có lọc "Chỉ câu sai"). Có nút "Làm lại" (xóa `exam:` và `result:`) và nút "Về danh sách đề". Nếu chưa có `result:{testId}`: hiện "Bạn chưa làm đề này" kèm nút "Bắt đầu".

## 9. Giao diện

- Màu: teal chính `#0F766E`, teal đậm `#134E4A`, nền `#F5F8F7`, viền `#E3ECE9`, nhấn cam `#F97316`, đúng `#10B981`, sai `#EF4444`.
- Font Be Vietnam Pro (`next/font/google`). Icon `lucide-react`.
- Card `rounded-2xl`, nút `rounded-xl`, bóng đổ nhẹ.
- Breakpoint `lg` (1024px): từ `lg` trở lên có sidebar cố định 280px (logo, ô tìm kiếm trang trí, 6 mục nav, thẻ người dùng ở dưới). Dưới `lg`: header (logo, cài đặt, avatar) và tab bar 6 mục ở dưới.
- Màn làm bài không dựa trên screenshot nào (không có). Phong cách mượn từ thẻ câu hỏi màn từ vựng (`webUI/5. test vocab 1.png`): đáp án dạng hàng có ô chữ cái A–D.

## 10. Xử lý lỗi

- `getTest` trả về null → `notFound()`.
- Đề `available: false` → nút Bắt đầu bị vô hiệu, nhãn "Chưa có dữ liệu"; vào thẳng `/lam-bai` thì hiện thông báo kèm link quay lại.
- `localStorage` không dùng được hoặc dữ liệu hỏng → try/catch, chạy phiên chỉ trong bộ nhớ.

## 11. Kiểm tra

- Vitest: `scoring.ts`, `legacyPart5.ts`, `examReducer.ts`.
- `npm run build` và `npm run lint` sạch lỗi.
- Chạy `next dev`, gọi từng route và kiểm tra mã 200 (route `testId` không tồn tại trả 404).
- Kiểm tra bằng tay ở 375px và 1440px: audio phát, chuyển Part, F5 không mất bài, nộp bài, kết quả đúng.

## 12. Handover sẽ có

Cấu trúc thư mục, tính năng đã xong và chưa xong, các giả định, cách chạy, việc tiếp theo. Có ghi chú về deploy backend: Rust Axum là server chạy lâu dài, không hợp với mô hình serverless của Vercel, nên đề xuất Railway, Fly.io hoặc Shuttle; frontend deploy lên Vercel.
