import {
  Clock3,
  ExternalLink,
  HelpCircle,
  Mail,
  MessageCircle,
  Search,
  ShieldCheck,
  Smartphone,
  Trash2,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Support | AMC MEP 24x7",
  description:
    "Get help with the AMC MEP 24x7 One app, account access, service requests, AMC records, marketplace listings, and account deletion.",
};

const supportTopics = [
  {
    title: "App access",
    body: "Help with signing in, profile details, QR login, phone number updates, and account access issues.",
    icon: Smartphone,
  },
  {
    title: "Service requests",
    body: "Support for creating, tracking, updating, or closing HVAC, electrical, fire safety, plumbing, and AMC service requests.",
    icon: MessageCircle,
  },
  {
    title: "Privacy and safety",
    body: "Questions about account security, personal information, data requests, and safety-related app concerns.",
    icon: ShieldCheck,
  },
];

const quickLinks = [
  { label: "Search AMC MEP", href: "/", icon: Search },
  { label: "Open web app", href: "https://app.amcmep.in", icon: ExternalLink },
  { label: "Delete account", href: "/delete-account", icon: Trash2 },
];

export default function SupportPage() {
  return (
    <main className="min-h-screen bg-[#f7f9fc] text-[#142033]">
      <header className="border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="text-3xl font-black text-blue-700">A</span>
            <span className="text-lg font-semibold">AMC MEP 24x7</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:border-blue-500 sm:flex"
            >
              <Search size={16} />
              Search
            </Link>
            <Link
              href="https://app.amcmep.in"
              className="flex h-10 items-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white"
            >
              Open app
              <ExternalLink size={15} />
            </Link>
          </div>
        </div>
      </header>

      <section className="px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_390px]">
          <section>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">
              Support
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Help for AMC MEP 24x7 One app users
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
              Use this page for support with your AMC MEP 24x7 One app account,
              service requests, AMC records, marketplace listings, business profiles, or
              safety-related concerns. We review every support request and reply as soon
              as possible.
            </p>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {supportTopics.map((topic) => (
                <article
                  key={topic.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <topic.icon className="text-blue-700" size={22} />
                  <h2 className="mt-4 font-semibold">{topic.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{topic.body}</p>
                </article>
              ))}
            </div>

            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <HelpCircle size={22} />
                </span>
                <div>
                  <h2 className="text-2xl font-semibold">Before contacting support</h2>
                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    Please include the email address or phone number used in the app, a
                    short description of the issue, and screenshots if they help explain
                    the problem. Do not send passwords, OTPs, payment card numbers, or
                    other sensitive secrets.
                  </p>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    For urgent safety or emergency service needs, contact your local
                    emergency service provider first. AMC MEP 24x7 support can help with
                    app and platform issues, but it is not an emergency response service.
                  </p>
                </div>
              </div>
            </section>
          </section>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-700">
                <Mail size={21} />
              </span>
              <div>
                <h2 className="text-xl font-semibold">Contact support</h2>
                <p className="text-sm text-slate-500">AMC MEP 24x7 One app</p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-500">Email</p>
              <a
                href="mailto:support@amcmep.in?subject=AMC%20MEP%2024x7%20One%20App%20Support"
                className="mt-1 block break-all text-lg font-semibold text-blue-700 hover:text-blue-800"
              >
                support@amcmep.in
              </a>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <Clock3 size={16} />
                Response time
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                We normally respond within 1-2 business days. Complex account,
                verification, or service-history questions may take longer.
              </p>
            </div>

            <div className="mt-6 grid gap-3">
              {quickLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:bg-blue-50"
                >
                  <span className="flex items-center gap-3">
                    <link.icon size={17} />
                    {link.label}
                  </span>
                  <ExternalLink size={14} className="text-slate-400" />
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
