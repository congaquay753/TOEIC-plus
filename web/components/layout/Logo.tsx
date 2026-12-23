import Image from "next/image";
import Link from "next/link";

export function Logo({ withTagline = true }: { withTagline?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <Image
        src="/media/mascot.png"
        alt="Mascot TOEIC plus"
        width={44}
        height={44}
        className="h-11 w-11 rounded-full border border-line bg-sky-400 object-cover"
      />
      <span>
        <span className="block text-lg font-bold leading-tight">TOEIC plus</span>
        {withTagline && <span className="block text-xs text-muted">Luyện thi TOEIC 4 kỹ năng</span>}
      </span>
    </Link>
  );
}
