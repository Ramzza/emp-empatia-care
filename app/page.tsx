import { connection } from "next/server";
import { AppointmentCallout } from "../components/appointment-callout";
import { Contact } from "../components/contact";
import { Hero } from "../components/hero";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { Specialties } from "../components/specialties";
import { Team } from "../components/team";
import { clinicConfig } from "../lib/server/clinic-config";

export default async function HomePage() {
  // Read clinic.json per request: the build runs without the deployment's configuration.
  await connection();
  const { doctors, contact } = clinicConfig();
  const phone = contact.phones[0];
  return (
    <>
      <SiteHeader phone={phone} />
      <main>
        <Hero />
        <Specialties />
        <Team doctors={doctors} phone={phone} />
        <AppointmentCallout />
        <Contact contact={contact} />
      </main>
      <SiteFooter />
    </>
  );
}
