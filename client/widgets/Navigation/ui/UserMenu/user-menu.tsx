"use client";

import { FC, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuLogOut, LuUserRound } from "react-icons/lu";
import { userMenuLinks } from "@/shared/config";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/shared/radix-ui";
import { useTranslation } from "@/shared/i18n";
import { cn } from "@/shared/lib";
import { SignOutDialog } from "@/features/account/sign-out";

// The round icon in the top right corner opens everything about the account: settings, statistics,
// the plan, the guide, and signing out at the bottom, apart from the rest
export const UserMenu: FC = () => {
  const { t } = useTranslation();
  const pathname = usePathname() ?? "/";
  const [signingOut, setSigningOut] = useState(false);
  const active = userMenuLinks.some((link) => pathname === link.hash || pathname.startsWith(`${link.hash}/`));

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("nav.account")}
          title={t("nav.account")}
          className={cn(
            "flex size-10 items-center justify-center rounded-full border border-neutral-200 bg-white/90 text-neutral-800 shadow-sm backdrop-blur transition-colors hover:bg-neutral-100",
            "dark:border-neutral-700 dark:bg-neutral-900/90 dark:text-neutral-100 dark:hover:bg-neutral-800",
            active && "border-neutral-900 dark:border-neutral-100",
          )}
        >
          <LuUserRound aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="min-w-52">
          {userMenuLinks.map((link) => (
            <DropdownMenuItem key={link.hash} asChild>
              <Link
                href={link.hash}
                aria-current={pathname === link.hash ? "page" : undefined}
                className="flex cursor-pointer items-center gap-2.5"
              >
                <link.icon aria-hidden className="size-4 text-neutral-500" />
                {t(`nav.${link.name}`)}
              </Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => setSigningOut(true)}
            className="flex cursor-pointer items-center gap-2.5 text-red-600 focus:bg-red-50 focus:text-red-700 dark:text-red-400 dark:focus:bg-red-950/40"
          >
            <LuLogOut aria-hidden className="size-4" />
            {t("nav.signOut")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {/* Outside the menu: it stays open after the menu closes */}
      <SignOutDialog open={signingOut} onClose={() => setSigningOut(false)} />
    </>
  );
};
