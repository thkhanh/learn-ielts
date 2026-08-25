import type { ReactNode } from "react";

/** The heading block every auth screen opens with. */
export function AuthHeading({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <>
      <h1 className="mb-2 text-[2.1rem] leading-[1.05]">{title}</h1>
      {children ? (
        <p className="mb-7 text-[0.95rem] text-ink-2">{children}</p>
      ) : null}
    </>
  );
}

/** Inline message strip — a coloured rule on the left, same as the form errors. */
export function Notice({
  tone = "bad",
  children,
}: {
  tone?: "bad" | "ok";
  children: ReactNode;
}) {
  return (
    <p
      role="alert"
      className={`border-l-[3px] bg-card px-3 py-2 text-[0.88rem] text-ink-2 ${
        tone === "ok" ? "border-ok" : "border-bad"
      }`}
    >
      {children}
    </p>
  );
}
