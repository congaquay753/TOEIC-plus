export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-linear-to-br from-page to-brand-soft">{children}</div>;
}
