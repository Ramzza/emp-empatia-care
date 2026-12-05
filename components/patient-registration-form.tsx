"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { api, errorText } from "../lib/client/api";
import { useMessages } from "../lib/client/i18n";
import { hashCnp } from "../lib/cnp";

export function PatientRegistrationForm({ csrfToken }: { csrfToken: string }) {
  const [cnp, setCnp] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { admin: { patients: t }, portal } = useMessages();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSubmitting(true);
    try {
      const cnpHash = await hashCnp(cnp.trim());
      await api("/api/admin/patients", { method: "POST", body: JSON.stringify({ cnpHash }) }, csrfToken);
      setCnp("");
      setMessage(t.done);
    } catch (error) {
      setMessage(errorText(error, portal.error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="mt-8 rounded border border-ink/10 bg-white p-6" onSubmit={submit}>
      <p className="text-[9px] font-bold tracking-widest text-muted">{t.eyebrow}</p>
      <h2 className="mt-2 text-xl font-semibold">{t.title}</h2>
      <label className="mt-5 block text-xs font-semibold">CNP
        <input className="mt-2 min-h-11 w-full rounded border border-ink/15 px-3 font-normal" value={cnp} onChange={(event) => setCnp(event.target.value)} inputMode="numeric" autoComplete="off" maxLength={13} pattern="[0-9]{13}" required />
        <span className="mt-2 block text-[10px] leading-5 text-muted">{t.hint}</span>
      </label>
      <p className="min-h-6 py-2 text-xs text-muted" aria-live="polite">{message}</p>
      <button className="w-full rounded bg-clinic px-5 py-4 text-xs font-semibold text-white disabled:opacity-50" type="submit" disabled={submitting}>{submitting ? t.submitting : t.submit}</button>
    </form>
  );
}
