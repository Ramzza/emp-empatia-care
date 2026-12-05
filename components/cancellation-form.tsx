"use client";

import { useState } from "react";
import { api, errorText } from "../lib/client/api";
import { useMessages } from "../lib/client/i18n";

export function CancellationForm({ appointmentId }: { appointmentId: string }) {
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { portal } = useMessages();
  const t = portal.cancel;

  async function cancel() {
    setMessage("");
    setSubmitting(true);
    try {
      await api(`/api/appointments/${encodeURIComponent(appointmentId)}/cancel`, {
        method: "POST", body: "{}",
      });
      setMessage(t.done);
    } catch (error) {
      setMessage(errorText(error, portal.error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-8 rounded border border-ink/10 bg-white p-6">
      <p className="text-xs leading-6 text-muted">{t.intro}</p>
      <p aria-live="polite" className="min-h-7 pt-3 text-xs text-muted">{message}</p>
      <button className="mt-2 rounded bg-clinic px-5 py-4 text-xs font-semibold text-white disabled:opacity-50" disabled={submitting} onClick={() => void cancel()} type="button">
        {submitting ? t.submitting : t.submit}
      </button>
    </div>
  );
}
