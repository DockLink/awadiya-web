import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/app/admin/login/LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

async function Form({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { error } = await searchParams;
  return <LoginForm notice={error === "not-admin" ? "This account isn't an admin yet. Ask the site owner to add you." : undefined} />;
}

export default function Page(props: PageProps<"/admin/login">) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-stone px-5 py-16">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-sm ring-1 ring-forest/10">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-moss">Avadiya CMS</p>
        <h1 className="mt-2 text-4xl">Sign in</h1>
        <p className="mt-2 text-sm text-muted">For the Avadiya team. Accounts are added in Supabase.</p>
        <div className="mt-8">
          <Suspense fallback={<LoginForm />}>
            <Form searchParams={props.searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
