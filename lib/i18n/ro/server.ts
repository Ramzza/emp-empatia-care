import { faqLimits } from "../../shared";

// API error messages and the confirmation email; never sent to the browser bundle.
export const server = {
  errors: {
    originNotAllowed: "Originea cererii nu este permisă.",
    notVerified: "Cererea nu a putut fi verificată.",
    tooManyAttempts: "Prea multe încercări. Încearcă din nou mai târziu.",
    tooManyBookings: "Prea multe încercări de programare. Încearcă din nou mai târziu.",
    badCredentials: "Utilizator sau parolă incorectă.",
    adminRequired: "Este necesar accesul de administrator.",
    notCancellable: "Programarea nu a fost găsită sau nu mai poate fi anulată.",
    invalidClinician: "Alege un medic valid.",
    cnpNotRegistered: "CNP-ul nu este înregistrat la clinică.",
    activeAppointment: "Există deja o programare activă pentru acest CNP.",
    securityCheck: "Completează verificarea de securitate și încearcă din nou.",
    slotUnavailable: "Ora nu mai este disponibilă. Alege un alt interval.",
    slotTaken: "Ora sau pacientul a fost programat între timp.",
    emailFailed: "Nu s-a putut trimite e-mailul de confirmare. Programarea nu a fost salvată.",
    hashedCnpOnly: "Trimite doar CNP-ul hash-uit.",
    unsupportedFields: "Cererea conține câmpuri neacceptate.",
    invalidCnp: "Introdu un CNP valid.",
    invalidEmail: "Introdu o adresă de e-mail validă.",
    invalidTime: "Alege o oră validă pentru programare.",
    invalidDate: "Alege o dată validă pentru programare.",
    invalidLocale: "Limbă neacceptată.",
    faqInvalid: "Lista de întrebări nu este validă.",
    faqTooMany: `Sunt permise cel mult ${faqLimits.entries} întrebări.`,
    faqIncomplete: "Fiecare întrebare are nevoie de text și de răspuns în română, engleză și maghiară.",
    faqTooLong: `Întrebarea poate avea cel mult ${faqLimits.question} caractere, iar răspunsul ${faqLimits.answer}.`,
    bodyTooLarge: "Cererea este prea mare.",
    invalidJson: "Cererea JSON nu este validă.",
    notFound: "Nu a fost găsit.",
    unexpected: "A apărut o eroare. Încearcă din nou.",
  },
  unknownDoctor: "Medic necunoscut",
  email: {
    subject: "Confirmarea programării - Empatia",
    confirmed: "Programarea ta a fost confirmată.",
    doctor: "Medic",
    when: "Data și ora",
    id: "ID programare",
    cancel: "Pentru anulare, accesează",
  },
};

export type ServerMessages = typeof server;
export type ServerErrorKey = keyof ServerMessages["errors"];
