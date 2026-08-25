import { ThemeToggle } from "@/components/theme-toggle";
import { SplitBar } from "@/components/ui";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[420px] flex-col justify-center px-6 py-16">
      <SplitBar
        className="mb-8"
        height={10}
        split={{
          listening: 20,
          reading: 20,
          writing: 20,
          speaking: 20,
          language: 20,
        }}
      />
      {children}
      <div className="mt-10 flex justify-center">
        <ThemeToggle />
      </div>
    </div>
  );
}
