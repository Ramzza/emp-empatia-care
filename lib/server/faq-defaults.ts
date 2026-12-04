import type { FaqEntry } from "../shared";

// Shown until an administrator saves the FAQ for the first time.
export const defaultFaqs: FaqEntry[] = [
  {
    question: "Când ar trebui să sun la 112 în loc să vin la cabinet?",
    answer: "Sună imediat la 112 dacă ai durere în piept, dificultăți severe de respirație, semne de accident vascular cerebral (asimetria feței, slăbiciune într-o parte a corpului, tulburări de vorbire), o sângerare abundentă, pierderea conștienței sau o reacție alergică severă. Cabinetul nu oferă servicii de urgență.",
  },
  {
    question: "Cât de des ar trebui să fac un control preventiv?",
    answer: "Pentru adulții fără afecțiuni cronice, un control anual la medicul de familie este un reper util. Frecvența analizelor și a screeningurilor depinde de vârstă, istoricul familial și factorii de risc, iar medicul tău îți poate recomanda un plan potrivit.",
  },
  {
    question: "Cum mă pregătesc pentru analizele de sânge?",
    answer: "Pentru majoritatea analizelor de rutină se recomandă să vii nemâncat, după 8–12 ore de post; apa plată este permisă. Evită alcoolul și efortul fizic intens cu o zi înainte. Întreabă medicul dacă trebuie să îți iei medicamentele obișnuite înainte de recoltare.",
  },
  {
    question: "Ce vaccinuri sunt recomandate adulților?",
    answer: "Vaccinarea antigripală anuală este recomandată mai ales persoanelor peste 65 de ani, celor cu boli cronice și femeilor însărcinate. Rapelul antitetanic se face, de regulă, la fiecare 10 ani. Medicul de familie îți poate verifica statusul vaccinal și îți poate recomanda alte vaccinuri în funcție de vârstă și de riscuri.",
  },
  {
    question: "Pot lua antibiotice fără rețetă pentru o răceală?",
    answer: "Nu. Majoritatea răcelilor sunt cauzate de virusuri, asupra cărora antibioticele nu acționează, iar folosirea lor fără indicație medicală favorizează rezistența bacteriilor. Dacă simptomele durează peste 7–10 zile sau se agravează, programează o consultație.",
  },
  {
    question: "Ce documente aduc la consultație?",
    answer: "Adu actul de identitate, lista medicamentelor pe care le iei (inclusiv suplimente) și scrisorile medicale, biletele de externare sau rezultatele analizelor recente.",
  },
  {
    question: "Ce presupune examenul de medicina muncii?",
    answer: "Examenul de medicina muncii stabilește dacă ești apt pentru postul pe care îl ocupi sau urmează să îl ocupi. Se face la angajare, periodic și la reluarea activității, iar la final primești fișa de aptitudine. Documentele necesare depind de cerințele angajatorului.",
  },
];
