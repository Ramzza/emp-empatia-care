// Home page (clinic site) text. This Romanian file defines the keys; en/ and hu/ must match it.
export const site = {
  brandHome: "Empatia, pagina principală",
  navLabel: "Navigare principală",
  nav: { about: "Despre noi", specialties: "Specialități", team: "Echipa", faq: "Întrebări frecvente", contact: "Contact" },
  bookCta: "Programare",
  hero: {
    eyebrow: "MEDICINĂ CU GRIJĂ, ÎN RITMUL TĂU",
    title: ["Grija începe", "cu ", "o conversație."],
    intro: "Un loc în care ești ascultat, înțeles și îngrijit cu atenție. Medicină de familie și medicina muncii, aproape de tine.",
    book: "Fă o programare ↗",
    team: "Descoperă echipa",
    tagline: "Un cabinet de familie, cu timp pentru tine.",
    badge: ["Îngrijire", "cu empatie"],
    since: ["TÂRGU MUREȘ", "DIN 2011"],
    section: "MEDICINĂ DE FAMILIE",
    more: "Află mai multe ↓",
  },
  specialties: {
    eyebrow: "CUM TE PUTEM AJUTA",
    title: ["Medicină atentă.", "Relații de durată."],
    intro: "Credem că îngrijirea bună începe atunci când cineva te ascultă cu adevărat. Îți oferim sprijin medical apropiat, într-un cabinet în care ești mai mult decât o programare.",
    visit: "Vizitează-ne la cabinet ↗",
    family: {
      label: "01 / ÎNGRIJIRE CONTINUĂ",
      title: "Medicină de familie",
      text: "Îngrijire medicală personalizată pentru tine și familia ta, cu atenție la fiecare etapă a vieții.",
    },
    work: {
      label: "02 / SĂNĂTATE LA SERVICIU",
      title: "Medicina muncii",
      text: "Servicii de medicina muncii pentru angajați și organizații, într-un proces clar și eficient.",
    },
  },
  team: {
    eyebrow: "OAMENII DIN SPATELE ÎNGRIJIRII",
    title: ["Profesioniști care", "pun omul pe primul loc."],
    intro: "Experiență medicală și o abordare personală, într-un cabinet de familie.",
    call: "Sună la cabinet",
  },
  contact: {
    eyebrow: "NE GĂSEȘTI AICI",
    title: ["Un cabinet aproape", "de tine."],
    intro: "Te așteptăm în Târgu Mureș. Pentru informații sau programări telefonice, ne poți suna în timpul programului.",
    address: "ADRESĂ",
    map: "Deschide harta ↗",
    phone: "TELEFON",
    online: "PROGRAMĂRI ONLINE",
    onlineText: "Disponibile pacienților înregistrați.",
  },
  footer: { tagline: "Grijă cu empatie. Târgu Mureș.", faq: "Întrebări frecvente" },
};

export type SiteMessages = typeof site;
