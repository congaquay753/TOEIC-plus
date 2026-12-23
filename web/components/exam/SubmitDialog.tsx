import { buttonClass } from "@/components/ui/Button";

export function SubmitDialog({
  open,
  unanswered,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  unanswered: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="submit-title">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6">
        <h2 id="submit-title" className="text-lg font-bold">
          Nộp bài?
        </h2>
        <p className="mt-2 text-sm text-muted">
          {unanswered > 0 ? `Bạn còn ${unanswered} câu chưa làm. Câu bỏ trống được tính là sai.` : "Bạn đã làm hết các câu."}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className={buttonClass("outline")}>
            Làm tiếp
          </button>
          <button type="button" onClick={onConfirm} className={buttonClass()}>
            Nộp bài
          </button>
        </div>
      </div>
    </div>
  );
}
