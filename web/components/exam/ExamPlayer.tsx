"use client";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, LayoutGrid, X } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { examReducer } from "@/lib/exam/examReducer";
import { flattenGroups, flattenQuestions } from "@/lib/exam/questions";
import { initExamState } from "@/lib/exam/session";
import { clearExam, saveExam, saveResult } from "@/lib/exam/storage";
import { deadlineOf } from "@/lib/exam/time";
import type { Test } from "@/types/test";
import { GroupView } from "./GroupView";
import { PartTabs } from "./PartTabs";
import { QuestionPalette } from "./QuestionPalette";
import { SubmitDialog } from "./SubmitDialog";
import { Timer } from "./Timer";

/** Must be rendered inside <ClientOnly>: its initial state comes from localStorage. */
export function ExamPlayer({ test }: { test: Test }) {
  const router = useRouter();
  const groups = useMemo(() => flattenGroups(test), [test]);
  const questions = useMemo(() => flattenQuestions(test), [test]);
  const [state, dispatch] = useReducer(examReducer, test, initExamState);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
    if (state.status === "in_progress") saveExam(state);
  }, [state]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [state.groupIndex]);

  const submittedRef = useRef(false);
  const submit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    saveResult({ testId: test.id, answers: stateRef.current.answers, submittedAt: Date.now() });
    clearExam(test.id);
    dispatch({ type: "SUBMIT" });
    router.replace(`/de-thi/${test.id}/ket-qua`);
  }, [router, test.id]);

  const jump = (index: number) => dispatch({ type: "GO_TO_GROUP", index });
  const current = groups[state.groupIndex];
  const answeredCount = questions.filter((q) => state.answers[q.question.id] !== undefined).length;
  const isFirst = state.groupIndex === 0;
  const isLast = state.groupIndex === groups.length - 1;

  const palette = (onJump: (i: number) => void) => (
    <QuestionPalette
      questions={questions}
      answers={state.answers}
      flagged={state.flagged}
      currentGroupIndex={state.groupIndex}
      onJump={onJump}
    />
  );

  return (
    <div className="min-h-dvh pb-24 lg:pb-8">
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Link href="/de-thi" aria-label="Thoát" className="text-muted hover:text-ink">
            <X className="h-6 w-6" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{test.title}</p>
            <p className="text-xs text-muted">
              {answeredCount}/{questions.length} câu đã làm
            </p>
          </div>
          <Timer deadline={deadlineOf(state)} onExpire={submit} />
          <button type="button" onClick={() => setConfirmOpen(true)} className={buttonClass("primary", "hidden sm:inline-flex")}>
            Nộp bài
          </button>
        </div>
        <PartTabs groups={groups} currentIndex={state.groupIndex} onJump={jump} />
      </header>

      <div className="mx-auto max-w-6xl gap-6 px-4 py-6 lg:grid lg:grid-cols-[1fr_300px]">
        {current && (
          <GroupView
            flat={current}
            answers={state.answers}
            flagged={state.flagged}
            onSelect={(questionId, option) => dispatch({ type: "SELECT", questionId, option })}
            onToggleFlag={(questionId) => dispatch({ type: "TOGGLE_FLAG", questionId })}
          />
        )}
        <aside className="hidden lg:block">
          <div className="sticky top-36">{palette(jump)}</div>
        </aside>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white lg:static lg:border-0 lg:bg-transparent">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 lg:pr-[324px]">
          <button type="button" disabled={isFirst} onClick={() => dispatch({ type: "PREV" })} className={buttonClass("outline")}>
            <ChevronLeft className="h-4 w-4" />
            Trước
          </button>
          <button type="button" onClick={() => setPaletteOpen(true)} className={buttonClass("ghost", "lg:hidden")}>
            <LayoutGrid className="h-4 w-4" />
            {answeredCount}/{questions.length}
          </button>
          {isLast ? (
            <button type="button" onClick={() => setConfirmOpen(true)} className={buttonClass()}>
              Nộp bài
            </button>
          ) : (
            <button type="button" onClick={() => dispatch({ type: "NEXT" })} className={buttonClass()}>
              Sau
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </nav>

      {paletteOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setPaletteOpen(false)}>
          <div className="absolute inset-x-0 bottom-0 max-h-[70dvh] overflow-y-auto rounded-t-3xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
            {palette((i) => {
              jump(i);
              setPaletteOpen(false);
            })}
          </div>
        </div>
      )}

      <SubmitDialog
        open={confirmOpen}
        unanswered={questions.length - answeredCount}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={submit}
      />
    </div>
  );
}
