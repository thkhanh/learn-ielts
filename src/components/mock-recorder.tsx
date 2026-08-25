"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Field, inputClass } from "@/components/ui";
import { overallBand, today } from "@/lib/utils";

const BANDS = Array.from({ length: 19 }, (_, i) => (i / 2).toFixed(1));

export function MockRecorder({
  suggestions,
  defaultWeek,
}: {
  suggestions: Array<{ label: string; week: number }>;
  defaultWeek: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bands, setBands] = useState({
    listening: "",
    reading: "",
    writing: "",
    speaking: "",
  });

  const preview = overallBand([
    bands.listening ? Number(bands.listening) : null,
    bands.reading ? Number(bands.reading) : null,
    bands.writing ? Number(bands.writing) : null,
    bands.speaking ? Number(bands.speaking) : null,
  ]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(event.currentTarget);

    const payload = {
      label: String(form.get("label") ?? "").trim(),
      takenOn: String(form.get("takenOn") ?? today()),
      planWeek: Number(form.get("planWeek")) || null,
      listening: bands.listening ? Number(bands.listening) : null,
      reading: bands.reading ? Number(bands.reading) : null,
      writing: bands.writing ? Number(bands.writing) : null,
      speaking: bands.speaking ? Number(bands.speaking) : null,
      note: String(form.get("note") ?? "").trim() || null,
    };

    const res = await fetch("/api/mocks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Couldn't save that result.");
      setBusy(false);
      return;
    }

    setBusy(false);
    setOpen(false);
    setBands({ listening: "", reading: "", writing: "", speaking: "" });
    router.refresh();
  }

  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        + Record a mock result
      </Button>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="border border-rule border-t-[3px] border-t-write bg-card p-5"
    >
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(160px,1fr))]">
        <Field label="Test">
          <select name="label" className={inputClass} defaultValue={suggestions[0]?.label}>
            {suggestions.map((s) => (
              <option key={s.label} value={s.label}>
                {s.label} (week {s.week})
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
        </Field>

        <Field label="Taken on">
          <input
            name="takenOn"
            type="date"
            defaultValue={today()}
            className={inputClass}
          />
        </Field>

        <Field label="Plan week">
          <input
            name="planWeek"
            type="number"
            min={1}
            max={12}
            defaultValue={defaultWeek}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="mt-4 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(120px,1fr))]">
        {(
          [
            ["listening", "Listening"],
            ["reading", "Reading"],
            ["writing", "Writing"],
            ["speaking", "Speaking"],
          ] as const
        ).map(([key, label]) => (
          <Field key={key} label={label}>
            <select
              value={bands[key]}
              onChange={(e) =>
                setBands((b) => ({ ...b, [key]: e.target.value }))
              }
              className={inputClass}
            >
              <option value="">—</option>
              {BANDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </Field>
        ))}
      </div>

      <div className="mt-4">
        <Field label="Note" hint="What broke, what to fix before the next one.">
          <textarea name="note" rows={2} className={inputClass} />
        </Field>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save result"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => setOpen(false)}
          disabled={busy}
        >
          Cancel
        </Button>
        {preview !== null ? (
          <span className="tnum font-mono text-[0.72rem] font-semibold tracking-[0.09em] text-ink-2 uppercase">
            Overall {preview.toFixed(1)}
          </span>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-[0.9rem] text-bad">
          {error}
        </p>
      ) : null}
    </form>
  );
}
