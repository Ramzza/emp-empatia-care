"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { api } from "../lib/client/api";
import type { FaqEntry } from "../lib/shared";

type EditableFaq = FaqEntry & { key: number };
const field = "mt-2 w-full rounded border border-ink/15 px-3 py-2 font-normal";

export function FaqEditor({ csrfToken }: { csrfToken: string }) {
  const nextKey = useRef(0);
  const [items, setItems] = useState<EditableFaq[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const withKeys = (faqs: FaqEntry[]) => faqs.map((faq) => ({ ...faq, key: nextKey.current++ }));
  const errorText = (error: unknown) => error instanceof Error ? error.message : "A apărut o eroare. Încearcă din nou.";

  useEffect(() => {
    let active = true;
    void api<{ faqs: FaqEntry[] }>("/api/faq").then((result) => {
      if (active) setItems(withKeys(result.faqs));
    }).catch((error: unknown) => {
      if (active) setMessage(errorText(error));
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
      setMessage("Întrebările au fost salvate.");
    } catch (error) {
      setMessage(errorText(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="mt-8 rounded border border-ink/10 bg-white p-6" onSubmit={save}>
      <p className="text-[9px] font-bold tracking-widest text-muted">PAGINA PUBLICĂ /faq</p>
      <h2 className="mt-2 text-xl font-semibold">Întrebări frecvente</h2>
      {loading ? <p className="mt-5 text-sm text-muted">Se încarcă întrebările…</p> : items.map((item, index) => (
        <fieldset className="mt-5 border-t border-ink/10 pt-5" key={item.key}>
          <legend className="sr-only">Întrebarea {index + 1}</legend>
          <label className="block text-xs font-semibold">Întrebare
            <input className={field} value={item.question} onChange={(event) => update(item.key, { question: event.target.value })} maxLength={200} required />
          </label>
          <label className="mt-3 block text-xs font-semibold">Răspuns
            <textarea className={`${field} min-h-24`} value={item.answer} onChange={(event) => update(item.key, { answer: event.target.value })} maxLength={1500} required />
          </label>
          <div className="mt-2 flex gap-4 text-xs text-muted">
            <button className="underline underline-offset-4 disabled:opacity-40" type="button" onClick={() => moveUp(index)} disabled={index === 0}>Mută mai sus</button>
            <button className="text-red-700 underline underline-offset-4" type="button" onClick={() => remove(item.key)}>Șterge</button>
          </div>
        </fieldset>
      ))}
      <button className="mt-5 rounded border border-ink/15 px-4 py-2 text-xs disabled:opacity-50" type="button" disabled={loading || items.length >= 30}
        onClick={() => setItems((current) => [...current, ...withKeys([{ question: "", answer: "" }])])}>+ Adaugă o întrebare</button>
      <p className="min-h-6 py-2 text-xs text-muted" aria-live="polite">{message}</p>
      <button className="w-full rounded bg-clinic px-5 py-4 text-xs font-semibold text-white disabled:opacity-50" type="submit" disabled={loading || saving}>{saving ? "Se salvează…" : "Salvează întrebările ↗"}</button>
    </form>
  );
}
