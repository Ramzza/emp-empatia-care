import Link from "next/link";
import { pageMessages } from "../lib/server/page-locale";

export async function Brand() {
  const t = (await pageMessages()).site;
  return (
    <Link className="inline-flex items-center gap-2.5" href="/" aria-label={t.brandHome}>
      <span className="grid size-8 place-items-center rounded-full border border-clinic text-clinic" aria-hidden="true">✳</span>
      <span className="text-[26px] font-extrabold tracking-[-1.6px]">empatia<span className="text-accent">.</span></span>
    </Link>
  );
}
