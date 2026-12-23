import { notFound } from "next/navigation";
import { ClientOnly } from "@/components/ClientOnly";
import { ExamPlayer } from "@/components/exam/ExamPlayer";
import { UnavailableNotice } from "@/components/exam/UnavailableNotice";
import { getTest, getTests } from "@/lib/services/testService";

export async function generateStaticParams() {
  const tests = await getTests();
  return tests.map((t) => ({ testId: t.id }));
}

export default async function ExamPage({ params }: { params: Promise<{ testId: string }> }) {
  const { testId } = await params;
  const test = await getTest(testId);
  if (!test) notFound();
  if (!test.available) return <UnavailableNotice title={test.title} />;
  return (
    <ClientOnly fallback={<p className="p-10 text-center text-muted">Đang tải đề thi...</p>}>
      <ExamPlayer test={test} />
    </ClientOnly>
  );
}
