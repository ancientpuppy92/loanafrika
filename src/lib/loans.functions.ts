import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { LOAN_APPLICATION_FEE } from "@/lib/loans";

const applicationSchema = z.object({
  country: z.enum(["NG", "KE"]),
  loanType: z.string().min(1).max(50),
  amount: z.number().positive().max(50_000_000),
  tenureMonths: z.number().int().positive().max(60),
  currency: z.enum(["NGN", "KES"]),
  purpose: z.string().max(500).optional(),
  employmentStatus: z.string().max(50).optional(),
  monthlyIncome: z.number().nonnegative().optional(),
  bvnOrId: z.string().max(50).optional(),
  bankName: z.string().max(100).optional(),
  accountNumber: z.string().max(30).optional(),
  fullName: z.string().min(1).max(120),
  phone: z.string().min(5).max(30),
});

export const initiateApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => applicationSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { error: profileError } = await supabase.from("profiles").upsert({
      id: userId,
      full_name: data.fullName,
      phone: data.phone,
      country: data.country,
    });
    if (profileError) throw new Error(profileError.message);

    const { data: application, error } = await supabase
      .from("loan_applications")
      .insert({
        user_id: userId,
        country: data.country,
        loan_type: data.loanType,
        amount: data.amount,
        tenure_months: data.tenureMonths,
        application_fee: LOAN_APPLICATION_FEE,
        currency: data.currency,
        payment_status: "not_required",
        purpose: data.purpose,
        employment_status: data.employmentStatus,
        monthly_income: data.monthlyIncome,
        bvn_or_id: data.bvnOrId,
        bank_name: data.bankName,
        account_number: data.accountNumber,
      })
      .select("id")
      .single();

    if (error || !application) {
      throw new Error(error?.message || "Failed to create application");
    }

    return { applicationId: application.id };
  });

export const getMyApplications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("loan_applications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return { applications: data ?? [] };
  });

export const getApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: application, error } = await supabase
      .from("loan_applications")
      .select("*")
      .eq("id", data.id)
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!application) throw new Error("Application not found");
    return { application };
  });