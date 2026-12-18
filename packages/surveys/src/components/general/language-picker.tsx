import { useLayoutEffect, useState } from "preact/hooks";
import { SingleSelect } from "@formbricks/survey-ui";
import type { TSurveyLanguage } from "@formbricks/types/surveys/types";
import { SubmitButton } from "@/components/buttons/submit-button";
import { ScrollableContainer } from "@/components/wrappers/scrollable-container";
import { getChoiceIndexFromKey, isTypingTarget } from "@/lib/choice-shortcuts";
import i18n from "@/lib/i18n.config";
import { getLanguageDisplayName } from "@/lib/language-display-name";
import { cn } from "@/lib/utils";

interface LanguagePickerProps {
  languages: TSurveyLanguage[];
  fullSizeCards: boolean;
  choiceShortcuts: boolean;
  onSelect: (language: TSurveyLanguage) => void;
}

export function LanguagePicker({ languages, fullSizeCards, choiceShortcuts, onSelect }: LanguagePickerProps) {
  const [selectedCode, setSelectedCode] = useState<string>();
  const selectedLanguage = languages.find(({ language }) => language.code === selectedCode);
  // Before a pick the browser language decides, if the survey offers it.
  const [browserCode] = useState(
    () =>
      (typeof navigator === "undefined" ? [] : navigator.languages)
        .map((tag) => tag.split("-")[0].toLowerCase())
        .map((primary) =>
          languages.find(({ language }) => language.code.split("-")[0].toLowerCase() === primary)
        )
        .find(Boolean)?.language.code
  );
  const locale =
    selectedCode ?? browserCode ?? languages.find((language) => language.default)?.language.code ?? "en";
  const t = i18n.getFixedT(locale);

  useLayoutEffect(() => {
    if (!choiceShortcuts) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || isTypingTarget(event.target)) return;
      const index = getChoiceIndexFromKey(event, languages.length);
      const language = index === null ? undefined : languages[index];
      if (!language) return;
      event.preventDefault();
      setSelectedCode(language.language.code);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [choiceShortcuts, languages]);

  return (
    <ScrollableContainer fullSizeCards={fullSizeCards}>
      <div className="space-y-6" lang={locale} dir={i18n.dir(locale)}>
        <SingleSelect
          elementId="assessment-language"
          inputId="assessment-language-input"
          headline={t("common.select_language")}
          dir={i18n.dir(locale)}
          options={languages.map(({ language: { code } }) => ({
            id: code,
            lang: code,
            label: getLanguageDisplayName(code),
          }))}
          value={selectedCode}
          onChange={setSelectedCode}
        />
        <div
          data-fb-block-actions
          className={cn(
            "flex w-full flex-row-reverse justify-between",
            fullSizeCards ? "bg-survey-bg sticky bottom-0" : ""
          )}>
          <div>
            <SubmitButton
              buttonLabel={t("common.next")}
              isLastQuestion={false}
              tabIndex={0}
              type="button"
              disabled={!selectedLanguage}
              onClick={() => {
                if (selectedLanguage) onSelect(selectedLanguage);
              }}
            />
          </div>
        </div>
      </div>
    </ScrollableContainer>
  );
}
