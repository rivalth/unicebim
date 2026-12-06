"use client";

import * as React from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { formatTRY } from "@unicebim/shared";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics";

type Person = { id: string; name: string };
type Expense = { id: string; label: string; amount: string; paidBy: string };

let counter = 0;
function nextId(prefix: string): string {
  counter += 1;
  return `${prefix}-${counter}`;
}

/**
 * Splits recurring household expenses and works out who owes whom.
 *
 * The settle-up step is what makes this useful: instead of a table of shares it
 * produces the smallest set of payments that squares everyone up.
 */
export function RoommateExpenseSplitter() {
  const [people, setPeople] = React.useState<Person[]>([
    { id: nextId("p"), name: "Ben" },
    { id: nextId("p"), name: "Ev arkadaşım" },
  ]);
  const [expenses, setExpenses] = React.useState<Expense[]>([
    { id: nextId("e"), label: "Kira", amount: "", paidBy: "" },
    { id: nextId("e"), label: "Elektrik", amount: "", paidBy: "" },
  ]);

  const total = expenses.reduce((sum, expense) => {
    const value = Number(expense.amount.replace(",", "."));
    return sum + (Number.isFinite(value) ? value : 0);
  }, 0);

  const share = people.length > 0 ? total / people.length : 0;

  // What each person actually paid.
  const paid = new Map<string, number>(people.map((person) => [person.id, 0]));
  for (const expense of expenses) {
    const value = Number(expense.amount.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) continue;
    const payer = expense.paidBy || people[0]?.id;
    if (!payer) continue;
    paid.set(payer, (paid.get(payer) ?? 0) + value);
  }

  const balances = people.map((person) => ({
    person,
    balance: (paid.get(person.id) ?? 0) - share,
  }));

  const settlements = settleUp(balances);

  const hasExpenses = total > 0;

  React.useEffect(() => {
    if (hasExpenses) track(ANALYTICS_EVENTS.toolUsed, { tool: "ev-arkadasi-gider" });
  }, [hasExpenses]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
      <div className="space-y-5">
        <Card>
          <CardContent className="space-y-4 pt-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Ev halkı</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setPeople((prev) => [...prev, { id: nextId("p"), name: `Kişi ${prev.length + 1}` }])
                }
              >
                <Plus className="size-4" /> Kişi ekle
              </Button>
            </div>

            <div className="space-y-2">
              {people.map((person, index) => (
                <div key={person.id} className="flex gap-2">
                  <Input
                    aria-label={`${index + 1}. kişinin adı`}
                    value={person.name}
                    onChange={(event) =>
                      setPeople((prev) =>
                        prev.map((item) =>
                          item.id === person.id ? { ...item, name: event.target.value } : item,
                        ),
                      )
                    }
                  />
                  {people.length > 2 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`${person.name} kişisini sil`}
                      onClick={() => setPeople((prev) => prev.filter((item) => item.id !== person.id))}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  ) : null}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 pt-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Aylık giderler</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setExpenses((prev) => [
                    ...prev,
                    { id: nextId("e"), label: "", amount: "", paidBy: "" },
                  ])
                }
              >
                <Plus className="size-4" /> Gider ekle
              </Button>
            </div>

            <div className="space-y-3">
              {expenses.map((expense) => (
                <div key={expense.id} className="grid gap-2 sm:grid-cols-[1.3fr_0.8fr_1fr_auto]">
                  <Input
                    aria-label="Gider adı"
                    placeholder="Kira"
                    value={expense.label}
                    onChange={(event) =>
                      setExpenses((prev) =>
                        prev.map((item) =>
                          item.id === expense.id ? { ...item, label: event.target.value } : item,
                        ),
                      )
                    }
                  />
                  <Input
                    aria-label="Tutar"
                    inputMode="decimal"
                    placeholder="0"
                    value={expense.amount}
                    onChange={(event) =>
                      setExpenses((prev) =>
                        prev.map((item) =>
                          item.id === expense.id ? { ...item, amount: event.target.value } : item,
                        ),
                      )
                    }
                  />
                  <select
                    aria-label="Kim ödedi"
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={expense.paidBy || people[0]?.id || ""}
                    onChange={(event) =>
                      setExpenses((prev) =>
                        prev.map((item) =>
                          item.id === expense.id ? { ...item, paidBy: event.target.value } : item,
                        ),
                      )
                    }
                  >
                    {people.map((person) => (
                      <option key={person.id} value={person.id}>
                        {person.name} ödedi
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Gideri sil"
                    onClick={() => setExpenses((prev) => prev.filter((item) => item.id !== expense.id))}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <CardContent className="space-y-4 pt-6">
            <div>
              <Label className="text-muted-foreground">Aylık toplam</Label>
              <p className="text-3xl font-extrabold tracking-tight tabular-nums">
                {formatTRY(total)}
              </p>
              <p className="text-sm text-muted-foreground">
                Kişi başı <strong className="text-foreground tabular-nums">{formatTRY(share)}</strong>
              </p>
            </div>

            {total > 0 ? (
              <div className="space-y-2 border-t pt-4">
                <h3 className="text-sm font-semibold">Hesaplaşma</h3>
                {settlements.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Herkes payı kadar ödemiş, kimsenin kimseye borcu yok.
                  </p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {settlements.map((settlement, index) => (
                      <li
                        key={index}
                        className="flex items-center justify-between gap-3 rounded-md bg-accent/50 px-3 py-2"
                      >
                        <span>
                          <strong>{settlement.from}</strong> → <strong>{settlement.to}</strong>
                        </span>
                        <span className="font-semibold tabular-nums">
                          {formatTRY(settlement.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="border-dashed">
          <CardContent className="space-y-3 pt-6 text-sm text-muted-foreground">
            <p>
              Bu giderler her ay tekrar ediyor. Uygulamada bir kez sabit gider olarak tanımlarsan
              her ay yeniden hesaplamana gerek kalmaz, bütçenden otomatik düşülür.
            </p>
            <Button asChild size="sm">
              <a href="/register">
                Sabit giderlerini kur <ArrowRight className="ml-2 size-4" />
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/**
 * Greedy settle-up: repeatedly match the biggest debtor with the biggest
 * creditor. Produces at most (n-1) payments, which is the minimum in practice.
 */
function settleUp(
  balances: { person: Person; balance: number }[],
): { from: string; to: string; amount: number }[] {
  const debtors = balances
    .filter((entry) => entry.balance < -0.01)
    .map((entry) => ({ name: entry.person.name, amount: -entry.balance }))
    .sort((a, b) => b.amount - a.amount);

  const creditors = balances
    .filter((entry) => entry.balance > 0.01)
    .map((entry) => ({ name: entry.person.name, amount: entry.balance }))
    .sort((a, b) => b.amount - a.amount);

  const payments: { from: string; to: string; amount: number }[] = [];

  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amount = Math.min(debtor.amount, creditor.amount);

    if (amount > 0.01) {
      payments.push({ from: debtor.name, to: creditor.name, amount });
    }

    debtor.amount -= amount;
    creditor.amount -= amount;

    if (debtor.amount <= 0.01) debtorIndex += 1;
    if (creditor.amount <= 0.01) creditorIndex += 1;
  }

  return payments;
}
