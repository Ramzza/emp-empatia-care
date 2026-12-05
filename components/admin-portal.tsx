"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { api, errorText } from "../lib/client/api";
import { useMessages } from "../lib/client/i18n";
import { AdminLoginForm } from "./admin-login-form";
import { AppointmentList } from "./appointment-list";
import { FaqEditor } from "./faq-editor";
import { PatientRegistrationForm } from "./patient-registration-form";

interface SessionResponse {
  admin: boolean;
  csrfToken?: string;
}

export function AdminPortal() {
  const [csrfToken, setCsrfToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const { admin: t, portal } = useMessages();

  useEffect(() => {
    let active = true;
    void api<SessionResponse>("/api/admin/session").then((session) => {
      if (active) setCsrfToken(session.admin ? session.csrfToken || "" : "");
    }).catch((error: unknown) => {
      if (active) setMessage(errorText(error, portal.error));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function logout() {
    try {
      await api("/api/admin/logout", { method: "POST", body: "{}" }, csrfToken);
      setCsrfToken("");
      setMessage(t.loggedOut);
    } catch (error) {
      setMessage(errorText(error, portal.error));
    }
  }

  let content: ReactNode;
  if (loading) content = <p className="mt-8 text-sm text-muted">{t.checking}</p>;
  else if (csrfToken) {
    content = <><div className="mt-8 flex items-center justify-between"><span className="text-sm text-muted">{t.signedIn}</span><button className="rounded border border-ink/15 px-4 py-2 text-xs" onClick={() => void logout()}>{t.logout}</button></div><PatientRegistrationForm csrfToken={csrfToken} /><AppointmentList /><FaqEditor csrfToken={csrfToken} /></>;
  } else {
    content = <><AdminLoginForm onAuthenticated={setCsrfToken} /><p aria-live="polite" className="mt-3 text-xs text-muted">{message}</p></>;
  }
  return content;
}
