import { useRevalidator } from "react-router";

import { SpecialDays } from "~/admin/hours/special-days";
import { WeeklyForm } from "~/admin/hours/weekly-form";
import { ADMIN } from "~/admin/messages";
import { ToastRegion, useToast } from "~/admin/toast";
import { fetchAdminOpeningHours } from "~/hours/hours-api";

import type { Route } from "./+types/hours";

export async function clientLoader() {
  return { hours: await fetchAdminOpeningHours() };
}

export default function AdminHours({ loaderData }: Route.ComponentProps) {
  const t = ADMIN.hours;
  const { hours } = loaderData;
  const { toast, show } = useToast();
  const revalidator = useRevalidator();

  return (
    <>
      <h1 className="type-heading text-h2">{ADMIN.nav.hours}</h1>
      <p className="mt-4 mb-8 max-w-[65ch] text-fg-muted">{t.lead}</p>

      <div className="grid max-w-3xl gap-12">
        <WeeklyForm initial={hours.weekly} onSaved={() => show(t.saved)} onError={(message) => show(message, "error")} />
        <SpecialDays
          today={hours.today}
          specialDays={hours.specialDays}
          onChanged={(message) => {
            show(message);
            void revalidator.revalidate();
          }}
          onError={(message) => show(message, "error")}
        />
      </div>

      <ToastRegion toast={toast} />
    </>
  );
}
