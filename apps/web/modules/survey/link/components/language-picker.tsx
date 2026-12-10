import { LanguagesIcon } from "lucide-react";
import { TSurveyLanguage } from "@formbricks/types/surveys/types";
import { TUserLocale } from "@formbricks/types/user";
import { PRIVACY_URL } from "@/lib/constants";
import { getTranslate } from "@/lingodotdev/server";
import { buttonVariants } from "@/modules/ui/components/button";

type Query = Record<string, string | string[] | undefined>;

function languageLabel(code: string): string {
  try {
    const label = new Intl.DisplayNames(code, { type: "language" }).of(code);
    if (label) return label.charAt(0).toLocaleUpperCase(code) + label.slice(1);
  } catch {
    // Older projects can carry codes without a corresponding locale.
  }
  return code;
}

export const LanguagePicker = async ({
  languages,
  locale,
  searchParams,
}: {
  languages: TSurveyLanguage[];
  locale: TUserLocale;
  searchParams: Query;
}) => {
  const t = await getTranslate(locale);
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value !== undefined) {
      for (const item of Array.isArray(value) ? value : [value]) params.append(key, item);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 p-6">
      <section
        aria-labelledby="assessment-language"
        className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <LanguagesIcon aria-hidden="true" className="mx-auto mb-4 size-8 text-slate-700" />
        <h1 id="assessment-language" className="mb-5 text-lg font-semibold text-slate-900">
          {t("common.select_language")}
        </h1>
        <div className="grid gap-3">
          {languages.map(({ language: { code } }) => {
            params.set("lang", code);
            return (
              <a
                key={code}
                href={`?${params}`}
                lang={code}
                className={buttonVariants({ variant: "outline", size: "lg" })}>
                {languageLabel(code)}
              </a>
            );
          })}
        </div>
        {PRIVACY_URL && (
          <a
            href={PRIVACY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-block text-sm text-slate-600 underline">
            {t("common.privacy")}
          </a>
        )}
      </section>
    </main>
  );
};
