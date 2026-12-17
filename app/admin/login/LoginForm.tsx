"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "@/app/admin/login/actions";

const input =
  "mt-2 block w-full rounded-xl border border-forest/15 bg-white px-4 py-3 text-base text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/15";

export function LoginForm({ notice }: { notice?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  const error = state.error ?? notice;
  return (
    <form action={action} className="space-y-5">
      <label className="block text-sm font-medium text-forest">
        Email
        <input name="email" type="email" autoComplete="username" required defaultValue={state.email} className={input} />
      </label>
      <label className="block text-sm font-medium text-forest">
        Password
        <input name="password" type="password" autoComplete="current-password" required className={input} />
      </label>
      {error && (
        <p role="alert" className="rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay-dark">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-forest px-6 font-medium text-sand transition-colors hover:bg-forest-deep disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
