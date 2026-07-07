"use client";

import { CheckCircle2, ExternalLink, Search, ShieldCheck, Trash2 } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";

type FormState = "idle" | "submitting" | "success" | "error";

export default function DeleteAccountPage() {
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");
  const [requestId, setRequestId] = useState("");

  async function submitDeletion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setMessage("");
    setRequestId("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      customerId: String(formData.get("customerId") ?? ""),
      confirm: String(formData.get("confirm") ?? ""),
    };

    const response = await fetch("/api/account-deletion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = (await response.json()) as { error?: string; requestId?: string };

    if (!response.ok) {
      setState("error");
      setMessage(result.error ?? "Could not submit the deletion request.");
      return;
    }

    event.currentTarget.reset();
    setState("success");
    setRequestId(result.requestId ?? "");
    setMessage("Your account has been marked for deletion in userData.");
  }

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
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_430px]">
          <section>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">
              Account deletion
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Delete your AMC MEP 24x7 One app account
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
              Use this secure request page to delete the account you created in the AMC MEP 24x7
              One app. After we verify the details you provide, your app account is disabled and
              personal profile information is removed from active use.
            </p>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                ["Verified request", "We use your account details only to confirm the correct account."],
                ["Account closure", "Once verified, the account is disabled and no longer available for normal app use."],
                ["Data handling", "Personal profile details are removed from active systems, subject to legal requirements."],
              ].map(([title, body]) => (
                <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <ShieldCheck className="text-blue-700" size={22} />
                  <h2 className="mt-4 font-semibold">{title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
                </article>
              ))}
            </div>

            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-semibold">Before you submit</h2>
              <p className="mt-4 text-sm leading-6 text-slate-600">
                Please provide the email, phone number, or customer ID connected with your app
                account. We ask for more than one detail to prevent accidental or unauthorized
                deletion. Type DELETE only when you are sure you want to close the account.
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Some records may be kept where required for security, legal compliance, payments,
                service history, or dispute resolution.
              </p>
            </section>
          </section>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-red-50 text-red-600">
                <Trash2 size={21} />
              </span>
              <div>
                <h2 className="text-xl font-semibold">Deletion request</h2>
                <p className="text-sm text-slate-500">Secure account verification</p>
              </div>
            </div>

            <form className="mt-6 grid gap-4" onSubmit={submitDeletion}>
              <label className="grid gap-2 text-sm font-medium">
                Name
                <input
                  name="name"
                  className="h-11 rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-600"
                  placeholder="Your name"
                />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Email
                <input
                  name="email"
                  type="email"
                  className="h-11 rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-600"
                  placeholder="Account email"
                />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Phone
                <input
                  name="phone"
                  className="h-11 rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-600"
                  placeholder="+91..."
                />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Customer ID or user ID
                <input
                  name="customerId"
                  className="h-11 rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-600"
                  placeholder="Shown in the app profile if available"
                />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Confirmation
                <input
                  name="confirm"
                  className="h-11 rounded-xl border border-slate-200 px-3 outline-none focus:border-blue-600"
                  placeholder="Type DELETE"
                />
              </label>

              <button
                disabled={state === "submitting"}
                className="mt-2 h-12 rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {state === "submitting" ? "Submitting..." : "Delete my account"}
              </button>

              {message ? (
                <div
                  className={`rounded-xl border p-4 text-sm leading-6 ${
                    state === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {state === "success" ? <CheckCircle2 className="mb-2" size={20} /> : null}
                  {message}
                  {requestId ? <p className="mt-1 font-mono text-xs">Reference: {requestId}</p> : null}
                </div>
              ) : null}
            </form>
          </aside>
        </div>
      </section>
    </main>
  );
}
