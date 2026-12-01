import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useCountry } from "@/lib/country-context";
import { APPLICATION_RECEIPT_SECONDS, formatMoney, getProduct } from "@/lib/loans";
import { initiateApplication } from "@/lib/loans.functions";
import { toast } from "sonner";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/apply/$loanType")({
  head: () => ({ meta: [
    { title: "Loan application — LendAfrica" },
    { name: "description", content: "Submit a fee-free loan application in Nigeria or Kenya. Every application is subject to lender review." },
    { property: "og:title", content: "Loan application — LendAfrica" },
    { property: "og:description", content: "Submit a fee-free loan application in Nigeria or Kenya. Every application is subject to lender review." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ApplyPage,
});

function ApplyPage() {
  const { loanType } = Route.useParams();
  const { config, country } = useCountry();
  const navigate = useNavigate();
  const product = getProduct(country, loanType);

  const initiateFn = useServerFn(initiateApplication);

  const [amount, setAmount] = useState<number>(product?.minAmount ?? 0);
  const [tenure, setTenure] = useState<number>(product?.tenureMonths[0] ?? 6);
  const [purpose, setPurpose] = useState("");
  const [employmentStatus, setEmploymentStatus] = useState("Employed");
  const [monthlyIncome, setMonthlyIncome] = useState<string>("");
  const [bvnOrId, setBvnOrId] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setAmount(product.minAmount);
      setTenure(product.tenureMonths[0]);
    }
  }, [product]);

  useEffect(() => {
    if (countdown === null || countdown === 0) return;
    const timer = window.setTimeout(() => {
      setCountdown((remaining) => remaining === null ? null : Math.max(remaining - 1, 0));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 grid place-items-center p-6 text-center">
          <div>
            <h1 className="text-xl font-semibold">Loan product not available in {config.name}</h1>
            <Button className="mt-4" onClick={() => navigate({ to: "/loans" })}>See available loans</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    if (amount < product.minAmount || amount > product.maxAmount) {
      toast.error(`Amount must be between ${formatMoney(product.minAmount, country)} and ${formatMoney(product.maxAmount, country)}`);
      return;
    }
    setSubmitting(true);
    try {
      const res = await initiateFn({
        data: {
          country,
          loanType: product.slug,
          amount,
          tenureMonths: tenure,
          currency: config.currencyCode,
          purpose: purpose || undefined,
          employmentStatus,
          monthlyIncome: monthlyIncome ? Number(monthlyIncome) : undefined,
          bvnOrId: bvnOrId || undefined,
          bankName: bankName || undefined,
          accountNumber: accountNumber || undefined,
          fullName,
          phone,
        },
      });
      setApplicationId(res.applicationId);
      setCountdown(APPLICATION_RECEIPT_SECONDS);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not submit your application");
    } finally {
      setSubmitting(false);
    }
  }

  if (countdown !== null && applicationId) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-16">
          <div className="border-y py-10 text-center">
            {countdown > 0 ? (
              <>
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" aria-hidden="true" />
                <h1 className="mt-5 text-2xl font-bold">Application received</h1>
                <p className="mt-2 text-muted-foreground">Preparing your submission confirmation</p>
                <p className="mt-6 font-mono text-5xl font-semibold tabular-nums" aria-live="polite">{countdown}</p>
                <p className="mt-2 text-sm text-muted-foreground">seconds</p>
              </>
            ) : (
              <>
                <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
                <h1 className="mt-5 text-2xl font-bold">Congratulations — your application was submitted</h1>
                <p className="mt-3 text-muted-foreground">
                  Your request for {formatMoney(amount, country)} is awaiting lender review. This confirmation is not a loan approval, and no funds have been credited.
                </p>
                <p className="mt-3 text-sm text-muted-foreground">No application fee is charged. Never pay an advance fee to unlock a loan.</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button onClick={() => navigate({ to: "/status/$id", params: { id: applicationId } })}>Track application</Button>
                  <Button variant="outline" onClick={() => navigate({ to: "/dashboard" })}>Your applications</Button>
                </div>
              </>
            )}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-3xl px-4 py-10 w-full">
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">{config.flag} {config.name}</p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{product.name} application</h1>
          <p className="text-muted-foreground mt-1">{product.tagline}</p>
        </div>

        <form onSubmit={onSubmit} className="rounded-2xl border bg-card p-6 space-y-6 shadow-soft">
          <Section title="Loan details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={`Amount (${config.currency})`}>
                <Input
                  type="number" required
                  min={product.minAmount} max={product.maxAmount}
                  value={amount} onChange={(e) => setAmount(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {formatMoney(product.minAmount, country)} – {formatMoney(product.maxAmount, country)}
                </p>
              </Field>
              <Field label="Tenure">
                <Select value={String(tenure)} onValueChange={(v) => setTenure(Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {product.tenureMonths.map((m) => (
                      <SelectItem key={m} value={String(m)}>{m} months</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Purpose (optional)" full>
                <Textarea value={purpose} onChange={(e) => setPurpose(e.target.value)} maxLength={500} placeholder="What will you use this for?" />
              </Field>
            </div>
          </Section>

          <Section title="About you">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name"><Input required value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={120} /></Field>
              <Field label="Phone"><Input required value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} /></Field>
              <Field label="Employment status">
                <Select value={employmentStatus} onValueChange={setEmploymentStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Employed", "Self-employed", "Business owner", "Student", "Unemployed"].map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label={`Monthly income (${config.currency})`}>
                <Input type="number" min={0} value={monthlyIncome} onChange={(e) => setMonthlyIncome(e.target.value)} />
              </Field>
              <Field label={country === "NG" ? "BVN" : "National ID"}>
                <Input value={bvnOrId} onChange={(e) => setBvnOrId(e.target.value)} maxLength={50} />
              </Field>
            </div>
          </Section>

          <Section title="Disbursement account">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={country === "KE" ? "Bank name (Safaricom or Airtel)" : "Bank name"}><Input value={bankName} onChange={(e) => setBankName(e.target.value)} maxLength={100} placeholder={country === "KE" ? "Safaricom or Airtel" : undefined} /></Field>
              <Field label="Account number"><Input value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} maxLength={30} /></Field>
            </div>
          </Section>

          <div className="rounded-lg bg-muted p-4 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-primary mt-0.5" />
            <div className="text-sm">
              <p className="font-medium">No application fee</p>
              <p className="text-muted-foreground">
                Applications are reviewed by the lender. Approval and disbursement are not guaranteed; never pay an advance fee to release loan funds.
              </p>
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {submitting ? "Submitting…" : "Submit loan application"}
          </Button>
        </form>
      </main>
      <Footer />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-semibold mb-3">{title}</h2>
      {children}
    </div>
  );
}
function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <Label className="mb-1.5 block">{label}</Label>
      {children}
    </div>
  );
}
