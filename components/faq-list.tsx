import type { Locale } from "../lib/i18n/locales";
import type { FaqEntry } from "../lib/shared";

export function FaqList({ faqs, locale, empty }: { faqs: FaqEntry[]; locale: Locale; empty: string }) {
  if (faqs.length === 0) {
    return <p className="mt-8 text-sm text-muted">{empty}</p>;
  }
  return (
    <div className="mt-8 divide-y divide-ink/10 rounded border border-ink/10 bg-white">
      {faqs.map((faq, index) => (
        <details className="group px-5 py-4 sm:px-8 sm:py-5" key={index}>
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
            <span>{faq.question[locale]}</span>
            <span aria-hidden="true" className="text-xl leading-6 text-clinic transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted">{faq.answer[locale]}</p>
        </details>
      ))}
    </div>
  );
}
