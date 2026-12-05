"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { api, errorText } from "../lib/client/api";
import { useMessages } from "../lib/client/i18n";
import { faqLimits } from "../lib/shared";
import type { FaqEntry } from "../lib/shared";

type EditableFaq = FaqEntry & { key: number };
const field = "mt-2 w-full rounded border border-ink/15 px-3 py-2 font-normal";

export function FaqEditor({ csrfToken }: { csrfToken: string }) {
  const nextKey = useRef(0);
  const [items, setItems] = useState<EditableFaq[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const { admin: { faq: t }, portal } = useMessages();
  const withKeys = (faqs: FaqEntry[]) => faqs.map((faq) => ({ ...faq, key: nextKey.current++ }));

  useEffect(() => {
    let active = true;
    void api<{ faqs: FaqEntry[] }>("/api/faq").then((result) => {
      if (active) setItems(withKeys(result.faqs));
    }).catch((error: unknown) => {
      if (active) setMessage(errorText(error, portal.error));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const update = (key: number, change: Partial<FaqEntry>) =>
    setItems((current) => current.map((item) => item.key === key ? { ...item, ...change } : item));
  const remove = (key: number) => setItems((current) => current.filter((item) => item.key !== key));
  const moveUp = (index: number) => setItems((current) => index === 0 ? current : [
    ...current.slice(0, index - 1), current[index] as EditableFaq, current[index - 1] as EditableFaq, ...current.slice(index + 1),
  ]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSaving(true);
    try {
      const faqs = items.map(({ question, answer }) => ({ question, answer }));
      const result = await api<{ faqs: FaqEntry[] }>("/api/admin/faq", { method: "PUT", body: JSON.stringify({ faqs }) }, csrfToken);
      setItems(withKeys(result.faqs));
      setMessage(t.saved);
    } catch (error) {
      setMessage(errorText(error, portal.error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="mt-8 rounded border border-ink/10 bg-white p-6" onSubmit={save}>
      <p className="text-[9px] font-bold tracking-widest text-muted">{t.eyebrow}</p>
      <h2 className="mt-2 text-xl font-semibold">{t.title}</h2>
      {loading ? <p className="mt-5 text-sm text-muted">{t.loading}</p> : items.map((item, index) => (
        <fieldset className="mt-5 border-t border-ink/10 pt-5" key={item.key}>
          <legend className="sr-only">{t.legend(index + 1)}</legend>
          <label className="block text-xs font-semibold">{t.question}
            <input className={field} value={item.question} onChange={(event) => update(item.key, { question: event.target.value })} maxLength={faqLimits.question} required />
          </label>
          <label className="mt-3 block text-xs font-semibold">{t.answer}
            <textarea className={`${field} min-h-24`} value={item.answer} onChange={(event) => update(item.key, { answer: event.target.value })} maxLength={faqLimits.answer} required />
          </label>
          <div className="mt-2 flex gap-4 text-xs text-muted">
            <button className="underline underline-offset-4 disabled:opacity-40" type="button" onClick={() => moveUp(index)} disabled={index === 0}>{t.moveUp}</button>
            <button className="text-red-700 underline underline-offset-4" type="button" onClick={() => remove(item.key)}>{t.remove}</button>
          </div>
        </fieldset>
      ))}
      <button className="mt-5 rounded border border-ink/15 px-4 py-2 text-xs disabled:opacity-50" type="button" disabled={loading || items.length >= faqLimits.entries}
        onClick={() => setItems((current) => [...current, ...withKeys([{ question: "", answer: "" }])])}>{t.add}</button>
      <p className="min-h-6 py-2 text-xs text-muted" aria-live="polite">{message}</p>
      <button className="w-full rounded bg-clinic px-5 py-4 text-xs font-semibold text-white disabled:opacity-50" type="submit" disabled={loading || saving}>{saving ? t.saving : t.save}</button>
    </form>
  );
}
