import Link from "next/link";
import { Check } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import RegisterForm from "./register-form";

const PERKS = [
  "Gelir ve giderlerini saniyeler içinde kaydet",
  "Bugün ne kadar harcayabileceğini gör",
  "Kira, abonelik ve sabit giderleri tek yerden takip et",
];

export default function RegisterPage() {
  return (
    <div className="w-full space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Hesap oluştur</h1>
        <p className="text-muted-foreground">
          Kurulum bir dakika sürer, sonrasında panonu birlikte hazırlarız.
        </p>
      </div>

      <ul className="space-y-2.5">
        {PERKS.map((perk) => (
          <li key={perk} className="flex items-start gap-3 text-sm">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="size-3" />
            </span>
            {perk}
          </li>
        ))}
      </ul>

      <Card>
        <CardContent className="pt-6">
          <RegisterForm />
        </CardContent>
      </Card>

      <p className="text-center text-sm text-muted-foreground">
        Zaten hesabın var mı?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Giriş yap
        </Link>
      </p>
    </div>
  );
}
