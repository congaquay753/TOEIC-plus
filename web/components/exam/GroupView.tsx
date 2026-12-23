import Image from "next/image";
import type { FlatGroup } from "@/lib/exam/questions";
import type { OptionKey } from "@/types/test";
import { AudioPlayer } from "./AudioPlayer";
import { QuestionCard } from "./QuestionCard";

export function GroupView({
  flat,
  answers,
  flagged,
  onSelect,
  onToggleFlag,
}: {
  flat: FlatGroup;
  answers: Record<string, OptionKey>;
  flagged: string[];
  onSelect: (questionId: string, option: OptionKey) => void;
  onToggleFlag: (questionId: string) => void;
}) {
  const { part, group } = flat;
  return (
    <section className="space-y-4">
      <div className="rounded-2xl bg-brand-dark px-5 py-4 text-white">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
          Part {part.part} · {part.skill === "listening" ? "Listening" : "Reading"}
        </p>
        <p className="mt-1 font-semibold">{part.title}</p>
      </div>
      {group.media?.audio && <AudioPlayer key={group.id} src={group.media.audio} />}
      {group.media?.image && (
        <Image
          src={group.media.image}
          alt="Ảnh minh họa câu hỏi"
          width={627}
          height={563}
          className="mx-auto w-full max-w-md rounded-2xl border border-line"
        />
      )}
      {group.passage && (
        <article className="whitespace-pre-line rounded-2xl border border-line bg-white p-5 leading-relaxed">{group.passage}</article>
      )}
      {group.questions.map((q) => (
        <QuestionCard
          key={q.id}
          question={q}
          selected={answers[q.id]}
          flagged={flagged.includes(q.id)}
          onSelect={(k) => onSelect(q.id, k)}
          onToggleFlag={() => onToggleFlag(q.id)}
        />
      ))}
    </section>
  );
}
