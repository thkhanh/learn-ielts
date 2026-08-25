"use client";

import { useFormStatus } from "react-dom";
import { Button, Field, inputClass } from "@/components/ui";
import { LEVEL_LABEL, LEVELS } from "@/lib/ai/schemas";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving…" : "Save"}
    </Button>
  );
}

export function SettingsForm({
  action,
  profile,
}: {
  action: (formData: FormData) => Promise<void>;
  profile: {
    planStart: string | null;
    testDate: string | null;
    level: string;
    testType: string;
    targetBand: number;
    dailyMinutes: number;
  };
}) {
  return (
    <form
      action={action}
      className="border border-rule border-t-[3px] border-t-write bg-card p-5"
    >
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        <Field
          label="Plan start"
          hint="Pick a Monday. Week 1 begins on this date."
        >
          <input
            name="planStart"
            type="date"
            defaultValue={profile.planStart ?? ""}
            className={inputClass}
          />
        </Field>

        <Field label="Test date" hint="Leave blank until you've booked.">
          <input
            name="testDate"
            type="date"
            defaultValue={profile.testDate ?? ""}
            className={inputClass}
          />
        </Field>

        <Field label="Test type">
          <select
            name="testType"
            defaultValue={profile.testType}
            className={inputClass}
          >
            <option value="academic">Academic</option>
            <option value="general">General Training</option>
          </select>
        </Field>

        <Field
          label="Current level"
          hint="Sets the difficulty of generated exercises."
        >
          <select
            name="level"
            defaultValue={profile.level}
            className={inputClass}
          >
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {LEVEL_LABEL[l]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Target band">
          <select
            name="targetBand"
            defaultValue={String(profile.targetBand)}
            className={inputClass}
          >
            {["6", "6.5", "7", "7.5", "8", "8.5"].map((b) => (
              <option key={b} value={b}>
                {Number(b).toFixed(1)}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Daily minutes" hint="Between 30 and 480.">
          <input
            name="dailyMinutes"
            type="number"
            min={30}
            max={480}
            step={15}
            defaultValue={profile.dailyMinutes}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="mt-6">
        <SaveButton />
      </div>
    </form>
  );
}
