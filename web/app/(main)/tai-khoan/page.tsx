import Image from "next/image";
import { Card } from "@/components/ui/Card";
import { ComingSoonButton } from "@/components/ui/ComingSoon";
import { StaticTabs } from "@/components/ui/StaticTabs";

const fieldClass = "mt-2 w-full rounded-xl border border-line bg-page px-4 py-3 text-ink disabled:opacity-80";

export default function AccountPage() {
  return (
    <>
      <Card className="mb-6 flex flex-wrap items-center gap-5">
        <Image src="/media/mascot.png" alt="" width={80} height={80} className="h-20 w-20 rounded-full bg-sky-400 object-cover" />
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-widest text-brand">Thẻ học viên</p>
          <h1 className="text-2xl font-bold">Học viên</h1>
        </div>
        <ComingSoonButton label="Sửa hồ sơ" variant="outline" />
      </Card>
      <StaticTabs items={["Mục tiêu", "Thành tích", "Giao diện", "Cài đặt", "Tài khoản"]} />
      <Card>
        <h2 className="text-xl font-bold">Mục tiêu của bạn</h2>
        <p className="text-sm text-muted">Lộ trình sẽ cập nhật khi bạn lưu.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-semibold">
            Mục tiêu điểm số
            <select disabled defaultValue="650" className={fieldClass}>
              {["450", "550", "650", "750", "850"].map((v) => (
                <option key={v} value={v}>
                  {v}+
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Phút mỗi ngày
            <select disabled defaultValue="30" className={fieldClass}>
              {["15", "30", "45", "60"].map((v) => (
                <option key={v} value={v}>
                  {v} phút
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold sm:col-span-2">
            Ngày thi dự kiến
            <input type="date" disabled className={fieldClass} />
          </label>
        </div>
        <div className="mt-6">
          <ComingSoonButton label="Lưu mục tiêu" />
        </div>
      </Card>
    </>
  );
}
