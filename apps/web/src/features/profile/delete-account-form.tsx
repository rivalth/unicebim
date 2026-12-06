"use client";

import * as React from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteAccountAction } from "@/app/actions/account";

const CONFIRMATION = "HESABIMI SİL";

/**
 * In-app account deletion.
 *
 * Both app stores require this to exist inside the product, not only as a
 * support request. The typed confirmation is deliberate friction: the action
 * cannot be undone.
 */
export function DeleteAccountForm() {
  const [open, setOpen] = React.useState(false);
  const [confirmation, setConfirmation] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const canSubmit = confirmation.trim().toLocaleUpperCase("tr") === CONFIRMATION;

  function onDelete() {
    setError(null);

    startTransition(async () => {
      const result = await deleteAccountAction(confirmation);

      if (!result.ok) {
        setError(result.message);
        return;
      }

      // Full reload rather than a router push: the session is gone, so every
      // cached server component has to be discarded.
      window.location.href = "/?hesap=silindi";
    });
  }

  if (!open) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Hesabını silmek tüm işlemlerini, cüzdanlarını, aboneliklerini ve profil bilgilerini
          kalıcı olarak siler. Bu işlem geri alınamaz. Silmeden önce verilerini Raporlar
          sayfasından dışa aktarabilirsin.
        </p>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Hesabımı silmek istiyorum
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-[var(--radius)] border border-destructive/40 bg-destructive/5 p-5">
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-destructive">Bu işlem geri alınamaz</p>
          <p className="text-sm text-muted-foreground">
            Hesabın ve tüm kayıtların kalıcı olarak silinecek. Devam etmek için aşağıdaki alana{" "}
            <strong className="text-foreground">{CONFIRMATION}</strong> yaz.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="delete-confirmation">Onay metni</Label>
        <Input
          id="delete-confirmation"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          placeholder={CONFIRMATION}
          autoComplete="off"
          aria-describedby="delete-confirmation-help"
        />
        <p id="delete-confirmation-help" className="text-xs text-muted-foreground">
          Büyük/küçük harf fark etmez.
        </p>
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button variant="destructive" onClick={onDelete} disabled={!canSubmit || pending}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          Hesabımı kalıcı olarak sil
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setOpen(false);
            setConfirmation("");
            setError(null);
          }}
          disabled={pending}
        >
          Vazgeç
        </Button>
      </div>
    </div>
  );
}
