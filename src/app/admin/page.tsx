
import Link from "next/link";
import { LogOut, Map, PlusCircle } from "lucide-react";

import { requireAdmin } from "@/lib/admin-auth";
import { getRepositoryTours } from "@/lib/github-content";
import { signOut } from "@/app/admin/actions";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const tours = await getRepositoryTours();

  return (
    <main className="min-h-screen bg-cream px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-coral">
              Overseas Travel Assistance
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Manage the packages shown on your travel website.
            </p>
          </div>

          <form action={signOut}>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 font-semibold text-navy transition hover:bg-slate-50"
            >
              <LogOut className="size-4" />
              Sign out
            </button>
          </form>
        </header>

        <section className="mt-10 grid gap-5 sm:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex size-11 items-center justify-center rounded-xl bg-orange/10 text-orange">
              <Map className="size-5" />
            </div>
            <p className="mt-5 text-sm font-medium text-slate-500">
              Total tours
            </p>
            <p className="mt-1 text-3xl font-bold text-navy">
              {tours.length}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              {tours.filter((tour) => tour.published).length} published ·{" "}
              {tours.filter((tour) => !tour.published).length} drafts
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex size-11 items-center justify-center rounded-xl bg-orange/10 text-orange">
              <PlusCircle className="size-5" />
            </div>
            <h2 className="mt-5 text-lg font-bold text-navy">
              Manage tour packages
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Add, edit, publish, and remove packages and their local images.
            </p>
            <Link
              href="/admin/tours"
              className="mt-5 inline-flex items-center rounded-lg bg-coral px-4 py-3 font-semibold text-white transition hover:opacity-90"
            >
              Manage tours
            </Link>
          </article>
        </section>

        <div className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-5 text-sm leading-7 text-blue-900">
          <p className="font-semibold">How publishing works</p>
          Saving a change commits it to the configured GitHub branch. Vercel
          builds and publishes the updated website automatically.
        </div>
      </div>
    </main>
  );
}
