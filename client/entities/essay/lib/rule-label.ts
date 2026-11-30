// Translation key of a rule code; codes have dots, which i18next reads as nesting, so they become underscores
export const ruleLabelKey = (code: string) => `essays.rules.${code.replaceAll(".", "_")}`;
