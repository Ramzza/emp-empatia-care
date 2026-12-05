"use client";

import { useEffect, useState } from "react";
import { api, errorText } from "../lib/client/api";
import { useLocale, useMessages } from "../lib/client/i18n";
import { clinicDate, clinicTime } from "../lib/format";
import type { Appointment } from "../lib/shared";

export function AppointmentList() {
  const locale = useLocale();
  const { admin: { schedule: t }, portal } = useMessages();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    void api<{ appointments: Appointment[] }>("/api/appointments").then((result) => {
      if (active) {
        setAppointments(result.appointments);
        setMessage("");
      }
    }).catch((error: unknown) => {
      if (active) setMessage(errorText(error, portal.error));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <section className="mt-8 rounded border border-ink/10 bg-white p-6">
      <div className="flex items-center justify-between"><div><p className="text-[9px] font-bold tracking-widest text-muted">{t.eyebrow}</p><h2 className="mt-2 text-xl font-semibold">{t.title}</h2></div><span className="grid size-9 place-items-center rounded-full bg-tint text-xs text-clinic">{appointments.length}</span></div>
      <p aria-live="polite" className="mt-5 text-xs text-muted">{loading ? t.loading : message || (appointments.length ? "" : t.empty)}</p>
      <div className="divide-y divide-ink/10">
        {appointments.map((appointment) => (
          <article className="flex items-center justify-between gap-4 py-4" key={appointment.id}>
            <div><p className="text-sm font-semibold">{appointment.doctorName}</p><p className="mt-1 text-xs text-muted">{clinicDate(appointment.startsAt, locale, { weekday: "short" })}</p></div>
            <p className="text-sm font-semibold">{clinicTime(appointment.startsAt, locale)} <span className="text-xs font-normal text-muted">{t.duration}</span></p>
          </article>
        ))}
      </div>
    </section>
  );
}
