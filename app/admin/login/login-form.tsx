"use client";

import { useActionState } from "react";
import { login, type FormState } from "@/app/admin/actions";

const initialState: FormState = undefined;

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium text-[var(--dark-text)]">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm text-[var(--dark-text)] outline-none focus:border-[var(--burgundy)]"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-medium text-[var(--dark-text)]">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm text-[var(--dark-text)] outline-none focus:border-[var(--burgundy)]"
        />
      </div>

      {state?.error && (
        <p className="text-sm text-[var(--burgundy)]">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-lg bg-[var(--burgundy)] px-4 py-2.5 text-sm font-semibold text-[var(--off-white)] transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
