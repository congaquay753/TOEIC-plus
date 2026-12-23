import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TestList } from "@/components/tests/TestList";
import { buttonClass } from "@/components/ui/Button";
import { ComingSoonButton } from "@/components/ui/ComingSoon";
import { HeroBanner } from "@/components/ui/HeroBanner";
import { PageTitle } from "@/components/ui/PageTitle";
import { getTests } from "@/lib/services/testService";

export default async function TestsPage() {
  const tests = await getTests();
  return (
    <>
      <PageTitle title="Đề thi" />
      <HeroBanner
        eyebrow="Thi thử"
        title={
          <>
            Thi thử TOEIC <span className="text-brand">120 phút</span>
          </>
        }
        description="Nghe 45 phút · Đọc 75 phút. Xem điểm và lời giải sau khi nộp."
      >
        <Link href="/de-thi/demo-test-1/lam-bai" className={buttonClass()}>
          Làm đề demo <ArrowRight className="h-4 w-4" />
        </Link>
        <ComingSoonButton label="Full test 200 câu" variant="outline" />
      </HeroBanner>
      <h2 className="mb-4 text-2xl font-bold">
        Chọn đề thi <span className="text-base font-medium text-muted">{tests.length} đề</span>
      </h2>
      <TestList tests={tests} />
    </>
  );
}
