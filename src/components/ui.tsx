import type { ReactNode } from "react";
import { cn, SKILL_VAR } from "@/lib/utils";
import type { Skill } from "@/lib/plan/types";

/* ------------------------------------------------------------------ *
 * SkillScope sets --c for its subtree. Every skill-tinted component
 * below reads text-skill / border-skill / bg-skill from it, so the
 * colour code stays consistent without a variant prop on each one.
 * ------------------------------------------------------------------ */

export function SkillScope({
  skill,
  as: Tag = "div",
  className,
  children,
  style,
}: {
  skill?: Skill;
  as?: "div" | "span" | "section" | "article" | "li";
  className?: string;
  children: ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <Tag
      className={className}
      style={
        {
          ...(skill ? { "--c": SKILL_VAR[skill] } : {}),
          ...style,
        } as React.CSSProperties
      }
    >
      {children}
    </Tag>
  );
}

export function Card({
  skill,
  className,
  children,
}: {
  skill?: Skill;
  className?: string;
  children: ReactNode;
}) {
  return (
    <SkillScope
      as="div"
      skill={skill}
      className={cn(
        "border border-rule bg-card p-5",
        skill && "border-t-[3px] border-t-skill",
        className,
      )}
    >
      {children}
    </SkillScope>
  );
}

export function Tag({
  skill,
  children,
  className,
}: {
  skill?: Skill;
  children: ReactNode;
  className?: string;
}) {
  return (
    <SkillScope
      as="span"
      skill={skill}
      className={cn(
        "inline-block border px-1.5 py-0.5 font-mono text-[0.64rem] font-semibold tracking-[0.11em] uppercase",
        "border-skill/35 bg-skill/12 text-skill",
        className,
      )}
    >
      {children}
    </SkillScope>
  );
}

export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={cn("eyebrow mb-2.5", className)}>{children}</p>;
}

export function SectionHead({
  index,
  title,
  children,
}: {
  index?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-7 border-t border-ink pt-3.5">
      {index ? (
        <span className="eyebrow mb-3 block">{index}</span>
      ) : null}
      <h2 className="mb-2.5 text-[clamp(1.7rem,3.4vw,2.3rem)] leading-[1.08]">
        {title}
      </h2>
      {children ? (
        <div className="measure text-ink-2">{children}</div>
      ) : null}
    </div>
  );
}

/** Horizontal five-ink stripe used as a section rule and a time split. */
export function SplitBar({
  split,
  className,
  height = 7,
}: {
  split: Record<Skill, number>;
  className?: string;
  height?: number;
}) {
  const order: Skill[] = [
    "listening",
    "reading",
    "writing",
    "speaking",
    "language",
  ];
  return (
    <div
      className={cn("flex w-full", className)}
      style={{ height }}
      aria-hidden="true"
    >
      {order.map((s) => (
        <span
          key={s}
          style={{ background: SKILL_VAR[s], width: `${split[s]}%` }}
        />
      ))}
    </div>
  );
}

export function Legend() {
  const order: Array<[Skill, string]> = [
    ["listening", "Listening"],
    ["reading", "Reading"],
    ["writing", "Writing"],
    ["speaking", "Speaking"],
    ["language", "Language lab"],
  ];
  return (
    <ul className="mb-5 flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[0.68rem] font-medium tracking-[0.09em] text-ink-2 uppercase">
      {order.map(([s, label]) => (
        <li key={s} className="flex items-center gap-1.5">
          <span
            className="block h-2.5 w-3.5"
            style={{ background: SKILL_VAR[s] }}
          />
          {label}
        </li>
      ))}
    </ul>
  );
}

export function Bar({
  label,
  value,
  max,
  skill,
}: {
  label: string;
  value: number;
  max: number;
  skill?: Skill;
}) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <SkillScope
      as="div"
      skill={skill}
      className="grid grid-cols-[minmax(90px,132px)_1fr_34px] items-center gap-2.5 font-mono text-[0.74rem]"
    >
      <span className="text-[0.66rem] font-semibold tracking-[0.04em] text-ink-2 uppercase">
        {label}
      </span>
      <span className="block h-[15px] bg-card-2">
        <span
          className="block h-[15px] bg-skill"
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className="tnum text-right text-ink-3">{value}</span>
    </SkillScope>
  );
}

export function Note({
  skill,
  children,
}: {
  skill?: Skill;
  children: ReactNode;
}) {
  return (
    <SkillScope
      as="div"
      skill={skill}
      className="my-5 border-l-[3px] border-skill bg-card px-4 py-3.5"
    >
      {children}
    </SkillScope>
  );
}

export function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
}) {
  return (
    <div className="bg-card p-3.5">
      <dt className="mb-1 font-mono text-[0.66rem] font-semibold tracking-[0.11em] text-ink-3 uppercase">
        {label}
      </dt>
      <dd className="font-display text-[1.22rem] leading-tight font-bold tracking-[-0.01em]">
        {value}
      </dd>
      {hint ? (
        <dd className="mt-1 text-[0.8rem] text-ink-3">{hint}</dd>
      ) : null}
    </div>
  );
}

export function StatRow({ children }: { children: ReactNode }) {
  return (
    <dl className="grid gap-px border border-rule bg-rule [grid-template-columns:repeat(auto-fit,minmax(160px,1fr))]">
      {children}
    </dl>
  );
}

export type ButtonVariant = "solid" | "outline" | "ghost";

/**
 * The button's looks without the button. A <Link> that should read as a button
 * wears this instead of wrapping one — an <a> around a <button> is invalid
 * HTML and gives screen readers two controls where there is one.
 */
export function buttonClass(
  variant: ButtonVariant = "solid",
  className?: string,
) {
  return cn(
    "inline-flex items-center justify-center gap-2 border px-4 py-2 font-mono text-[0.72rem] font-semibold tracking-[0.1em] uppercase transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-45",
    variant === "solid" &&
      "border-ink bg-ink text-paper hover:bg-ink-2 hover:border-ink-2",
    variant === "outline" &&
      "border-rule-2 bg-card text-ink hover:border-ink hover:bg-card-2",
    variant === "ghost" &&
      "border-transparent bg-transparent text-ink-2 hover:text-ink",
    className,
  );
}

export function Button({
  children,
  variant = "solid",
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
}) {
  return (
    <button {...rest} className={buttonClass(variant, className)}>
      {children}
    </button>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="eyebrow mb-1.5 block">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[0.8rem] text-ink-3">{hint}</span> : null}
    </label>
  );
}

export const inputClass =
  "w-full border border-rule-2 bg-card px-3 py-2 text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none";

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto border border-rule bg-card">
      <table className="w-full min-w-[560px] border-collapse text-[0.93rem]">
        {children}
      </table>
    </div>
  );
}

export const thClass =
  "border-b border-rule-2 bg-card-2 px-3 py-2.5 text-left font-mono text-[0.66rem] font-semibold tracking-[0.1em] whitespace-nowrap text-ink-3 uppercase";
export const tdClass = "border-b border-rule px-3 py-2.5 align-top";

export function Empty({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="border border-dashed border-rule-2 bg-card p-8 text-center">
      <h3 className="mb-2 text-[1.05rem]">{title}</h3>
      {children ? (
        <div className="mx-auto max-w-[46ch] text-[0.92rem] text-ink-2">
          {children}
        </div>
      ) : null}
    </div>
  );
}
