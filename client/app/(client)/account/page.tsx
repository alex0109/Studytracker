import { FC } from "react";
import { AccountSettings } from "@/widgets/AccountSettings";
import { getServerT } from "@/shared/i18n/server";

const Account: FC = async () => {
  const { t } = await getServerT();

  return (
    <div className="flex w-full flex-col items-center px-4 pb-24">
      <div className="flex w-full max-w-5xl flex-col">
        <header className="mb-4 flex flex-col gap-1 px-1 lg:mb-10">
          <h1 className="text-3xl! font-semibold! tracking-tight">{t("nav.settings")}</h1>
          <p className="text-pretty text-neutral-500 dark:text-neutral-400">{t("account.settings.subtitle")}</p>
        </header>
        <AccountSettings />
      </div>
    </div>
  );
};

export default Account;
