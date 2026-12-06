import Link from "next/link";
import { Wallet } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <div className="w-full space-y-6">
      <div className="space-y-3">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Wallet className="size-6" />
        </span>
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Tekrar hoş geldin</h1>
          <p className="text-muted-foreground">Bütçeni takip etmeye kaldığın yerden devam et.</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <LoginForm />
        </CardContent>
      </Card>

      <p className="text-center text-sm text-muted-foreground">
        Hesabın yok mu?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Kayıt ol
        </Link>
      </p>
    </div>
  );
}
