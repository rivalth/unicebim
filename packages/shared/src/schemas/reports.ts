import { z } from "zod";

export const reportFilterSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  categories: z.array(z.string()).optional(),
  types: z.array(z.enum(["income", "expense"])).optional(),
  minAmount: z.number().finite().optional(),
  maxAmount: z.number().finite().optional(),
});

export const reportSectionsSchema = z.object({
  includeProfile: z.boolean().default(true),
  includeTransactions: z.boolean().default(true),
  includeWallets: z.boolean().default(true),
  includeFixedExpenses: z.boolean().default(true),
  includeStatistics: z.boolean().default(true),
  includeCategoryBreakdown: z.boolean().default(true),
  includeDailyBreakdown: z.boolean().default(false),
  includeMonthlyTrends: z.boolean().default(false),
});

export const generateReportSchema = z.object({
  // `prefault` applies the *input* default, so the per-field defaults inside
  // `reportSectionsSchema` still fill in when the client omits the object.
  filters: reportFilterSchema.prefault({}),
  sections: reportSectionsSchema.prefault({}),
});

export type ReportFilterInput = z.infer<typeof reportFilterSchema>;
export type ReportSectionsInput = z.infer<typeof reportSectionsSchema>;
export type GenerateReportInput = z.infer<typeof generateReportSchema>;
