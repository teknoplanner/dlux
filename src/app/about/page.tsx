import type { Metadata } from "next";
import Link from "next/link";
import { apps, developer } from "@/data/apps";
import { tools } from "@/data/tools";

const url = `${developer.website}/about/`;
const description = "D Lucky X is an independent studio from Indonesia that makes casual Android games, offline utility apps, free browser tools and guides.";

export const metadata: Metadata = {
  title: { absolute: "About D Lucky X | Indie Android Game and App Studio" },
  description,
  alternates: { canonical: url },
  openGraph: { title: "About D Lucky X", description, url, type: "website" },
};

export default function AboutPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: developer.name,
    url: developer.website,
    email: developer.email,
    sameAs: [developer.playStoreUrl],
  };
  return (
    <div className="bg-[#fafaf9] pt-28 pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="mx-auto max-w-3xl space-y-10 px-4 text-base leading-7 text-slate-700 sm:px-6">
        <header>
          <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">About D Lucky X</h1>
          <p className="mt-5 text-lg">{description}</p>
        </header>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-slate-950">What we publish</h2>
          <p>
            Our {apps.length} apps on Google Play are small and work offline: games for short breaks, learning games for children, and
            tools such as a PDF editor and a personal budget tracker. None of them need an account.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {apps.map((a) => (
              <li key={a.slug}>
                <Link href={`/apps/${a.slug}/`} className="inline-flex min-h-[44px] items-center font-semibold text-emerald-800 underline underline-offset-2">{a.name}</Link>
              </li>
            ))}
          </ul>
          <p>
            On this site we also keep{" "}
            <Link href="/en/tools/" className="font-semibold text-emerald-800 underline underline-offset-2">{tools.length + 1} free browser tools</Link>{" "}
            (calculators, converters, timers, a math worksheet maker) and a{" "}
            <Link href="/blog/" className="font-semibold text-emerald-800 underline underline-offset-2">blog</Link> with how-to guides for our apps,
            mobile games and phone accessories, in Indonesian and English.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-slate-950">How the site is paid for</h2>
          <p>
            The apps and tools are free. The site shows Google ads, and some guides link to products on Amazon and Shopee that may pay us
            a commission. Details are in the <Link href="/privacy/" className="font-semibold text-emerald-800 underline underline-offset-2">privacy policy</Link>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-slate-950">Contact</h2>
          <p>
            Questions, bug reports or corrections to an article: email{" "}
            <a href={`mailto:${developer.email}`} className="font-semibold text-emerald-800 underline underline-offset-2">{developer.email}</a>{" "}
            or use the <Link href="/contact/" className="font-semibold text-emerald-800 underline underline-offset-2">contact page</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
