import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — LendAfrica" },
      { name: "description", content: "Learn about LendAfrica's loan application service for customers in Nigeria and Kenya." },
      { property: "og:title", content: "About LendAfrica" },
      { property: "og:description", content: "Learn about LendAfrica's loan application service for customers in Nigeria and Kenya." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-3xl px-4 py-16 w-full">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">About LendAfrica</h1>
        <p className="text-muted-foreground mt-4 leading-relaxed">
          LendAfrica helps customers in Nigeria and Kenya submit quick-cash, personal, and SME loan requests online.
        </p>
        <p className="text-muted-foreground mt-4 leading-relaxed">
          There is no application fee. Every request is subject to lender review, and submitting an application does not guarantee approval or disbursement.
        </p>
        <div className="mt-8 rounded-xl border bg-card p-6">
          <h2 className="font-semibold">Need help?</h2>
          <p className="text-sm text-muted-foreground mt-1">Email support@lendafrica.example or <Link to="/loans" className="text-primary underline">explore our loans</Link>.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
