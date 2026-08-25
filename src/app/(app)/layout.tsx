import { Nav } from "@/components/nav";
import { requireUser } from "@/lib/session";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <>
      <Nav name={user.name} />
      <main className="mx-auto max-w-[1120px] px-6 pt-10 pb-24">{children}</main>
    </>
  );
}
