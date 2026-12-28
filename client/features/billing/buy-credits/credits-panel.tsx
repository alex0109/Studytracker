"use client";

import { FC, ReactNode, useState } from "react";
import { LuChevronDown, LuClock, LuCoins, LuLoaderCircle, LuReceiptText, LuWandSparkles } from "react-icons/lu";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button, toast } from "@/shared/radix-ui";
import { useSession } from "@/shared/context";
import { cn } from "@/shared/lib";
import { useTranslation } from "@/shared/i18n";
import { aiKeys } from "@/entities/ai";
import { billingKeys, formatPrice, setCreditAutoUse, useCreditPricing, useCreditWallet } from "@/entities/billing";
import { useCreditCheckout } from "./use-credit-checkout";
import { CreditHistory } from "./credit-history";

// A quiet, bordered row that opens what is under it; children may be a function, to render only when open
const Disclosure: FC<{ title: string; icon?: ReactNode; children: ReactNode | ((open: boolean) => ReactNode) }> = ({ title, icon, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
      >
        {icon && <span aria-hidden className="shrink-0 text-neutral-400">{icon}</span>}
        <span className="flex-1">{title}</span>
        <LuChevronDown aria-hidden className={cn("shrink-0 text-neutral-400 transition", open && "rotate-180")} />
      </button>
      {open && <div className="px-4 pb-4">{typeof children === "function" ? children(open) : children}</div>}
    </div>
  );
};

// The credit wallet: balance, packs to buy, auto-use for study AI; what things cost and the history on demand
export const CreditsPanel: FC = () => {
  const { t, i18n } = useTranslation();
  const { token } = useSession();
  const queryClient = useQueryClient();
  const { creditPricing } = useCreditPricing();
  const { creditWallet } = useCreditWallet();
  const { buyPack, buyingPack } = useCreditCheckout();

  const autoUse = useMutation({
    mutationFn: (enabled: boolean) => setCreditAutoUse(token, enabled),
    onSuccess: (wallet) => {
      queryClient.setQueryData(billingKeys.creditWallet(), wallet);
      queryClient.invalidateQueries({ queryKey: aiKeys.usage() });
    },
    onError: () => toast({ title: `❌${t("credits.checkoutError")}`, variant: "error" }),
  });

  const packs = creditPricing?.packs ?? [];
  // The most credits per unit of money
  const ratio = (pack: { credits: number; price: number }) => pack.credits / pack.price;
  const best = packs.length > 1 ? packs.reduce((a, b) => (ratio(b) > ratio(a) ? b : a)).id : null;
  const money = (price: number, currency: string) => formatPrice(Math.round(price * 100), currency.toLowerCase(), i18n.language);
  const unit = (feature: string) => {
    const name = t(`ai.units.${feature}` as "ai.units.VideoTranscript");
    return name ? ` ${name}` : "";
  };

  const autoOn = creditWallet?.autoUseForStudy ?? false;
  const autoLocked = !creditWallet || autoUse.isPending;

  return (
    <div className="flex flex-col gap-6">
      {/* Balance */}
      <div className="flex items-center gap-4 rounded-2xl bg-linear-to-br from-violet-50 to-white p-4 sm:p-5 dark:from-violet-950/30 dark:to-neutral-900">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-300"
        >
          <LuCoins className="size-6" />
        </span>
        <div className="flex flex-col">
          <span className="text-xs font-medium tracking-wide text-neutral-500 uppercase">{t("credits.balance")}</span>
          <span className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold tabular-nums sm:text-4xl">{(creditWallet?.balance ?? 0).toLocaleString(i18n.language)}</span>
            <span className="text-sm text-neutral-500">{t("credits.unit")}</span>
          </span>
        </div>
      </div>

      {/* Packs */}
      {creditPricing?.checkoutAvailable === false ? (
        <p className="text-sm text-neutral-500">{t("credits.unavailable")}</p>
      ) : (
        <div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {packs.map((pack) => {
              // The single best-value pack leads; with one pack it leads too
              const lead = pack.id === best || best === null;
              return (
                <div
                  key={pack.id}
                  className={cn(
                    "relative flex flex-col items-center gap-4 rounded-2xl border p-5 text-center transition",
                    lead
                      ? "border-violet-300 bg-violet-50/60 shadow-sm shadow-violet-900/5 dark:border-violet-700 dark:bg-violet-950/30"
                      : "border-neutral-200 hover:border-violet-200 hover:bg-neutral-50/60 dark:border-neutral-800 dark:hover:border-violet-900 dark:hover:bg-neutral-800/40",
                  )}
                >
                  {pack.id === best && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-violet-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
                      {t("credits.bestValue")}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5 text-2xl font-bold tabular-nums">
                    <LuCoins aria-hidden className={cn("size-5", lead ? "text-violet-500" : "text-neutral-400")} />
                    {pack.credits.toLocaleString(i18n.language)}
                  </span>
                  <span className="text-lg font-semibold text-neutral-700 dark:text-neutral-200">{money(pack.price, pack.currency)}</span>
                  <Button
                    size="lg"
                    variant={lead ? "default" : "outline"}
                    className={cn("w-full", lead && "bg-violet-600 text-white hover:bg-violet-700")}
                    disabled={!!buyingPack}
                    onClick={() => buyPack(pack.id)}
                  >
                    {buyingPack === pack.id && <LuLoaderCircle aria-hidden className="animate-spin" />}
                    {t("credits.buyPack")}
                  </Button>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-center text-xs text-neutral-400 dark:text-neutral-500">{t("credits.packNote")}</p>
        </div>
      )}

      {/* Auto-pay from credits when the quota runs out */}
      <label
        className={cn(
          "flex items-center gap-3 rounded-2xl border border-neutral-200 p-4 transition dark:border-neutral-800",
          autoLocked ? "cursor-default opacity-60" : "cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800/50",
        )}
      >
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
        >
          <LuWandSparkles className="size-4" />
        </span>
        <span className="flex flex-1 flex-col gap-0.5">
          <span className="text-sm font-medium">{t("credits.auto")}</span>
          <span className="text-xs text-neutral-500">{t("credits.autoHint")}</span>
        </span>
        <input
          type="checkbox"
          checked={autoOn}
          disabled={autoLocked}
          onChange={(event) => autoUse.mutate(event.target.checked)}
          className="sr-only"
        />
        <span
          aria-hidden
          className={cn(
            "relative h-6 w-11 shrink-0 rounded-full transition-colors",
            autoOn ? "bg-violet-600" : "bg-neutral-200 dark:bg-neutral-700",
          )}
        >
          <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-all", autoOn ? "left-[1.375rem]" : "left-0.5")} />
        </span>
      </label>

      {/* Details, folded away */}
      <div className="flex flex-col gap-2">
        {creditPricing && creditPricing.prices.length > 0 && (
          <Disclosure title={t("credits.prices")} icon={<LuReceiptText className="size-4" />}>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
              {creditPricing.prices.map((price) => (
                <div key={price.feature} className="flex items-baseline justify-between gap-3">
                  <dt className="text-neutral-600 dark:text-neutral-400">{t(`ai.features.${price.feature}` as "ai.features.QuestionGeneration")}</dt>
                  <dd className="font-medium tabular-nums">
                    {price.block > 1
                      ? t("credits.perBlock", { credits: price.credits, block: price.block, unit: unit(price.feature) })
                      : t("credits.perRequest", { credits: price.credits })}
                  </dd>
                </div>
              ))}
            </dl>
          </Disclosure>
        )}

        {/* Loaded only when opened */}
        <Disclosure title={t("credits.history")} icon={<LuClock className="size-4" />}>{(open) => open && <CreditHistory />}</Disclosure>
      </div>
    </div>
  );
};
