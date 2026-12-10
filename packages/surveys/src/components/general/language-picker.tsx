import { useLayoutEffect, useState } from "preact/hooks";
import { SingleSelect } from "@formbricks/survey-ui";
import type { TSurveyLanguage, TSurveyWelcomeCard } from "@formbricks/types/surveys/types";
import { SubmitButton } from "@/components/buttons/submit-button";
import { ScrollableContainer } from "@/components/wrappers/scrollable-container";
import { getChoiceIndexFromKey, isTypingTarget } from "@/lib/choice-shortcuts";
import { getLocalizedValue } from "@/lib/i18n";
import i18n from "@/lib/i18n.config";
import { getLanguageDisplayName } from "@/lib/language-display-name";
import { cn } from "@/lib/utils";

interface LanguagePickerProps {
  heading: string;
  languages: TSurveyLanguage[];
  welcomeCard?: TSurveyWelcomeCard;
  fullSizeCards: boolean;
  choiceShortcuts: boolean;
  onStart: (language: TSurveyLanguage) => void;
}

export function LanguagePicker({
  heading,
  languages,
  welcomeCard,
  fullSizeCards,
  choiceShortcuts,
  onStart,
}: LanguagePickerProps) {
  const [selectedCode, setSelectedCode] = useState<string>();
  const selectedLanguage = languages.find(({ language }) => language.code === selectedCode);
  const languageCode =
    selectedLanguage && !selectedLanguage.default ? selectedLanguage.language.code : "default";
  const t = i18n.getFixedT(
    selectedCode ?? languages.find((language) => language.default)?.language.code ?? "en"
  );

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
      <div className="space-y-6">
        <SingleSelect
          elementId="assessment-language"
          inputId="assessment-language-input"
          headline={selectedLanguage ? t("common.select_language", { defaultValue: heading }) : heading}
          description={getLocalizedValue(welcomeCard?.subheader, languageCode)}
          options={languages.map(({ language: { code } }) => ({
            id: code,
            label: getLanguageDisplayName(code),
          }))}
          value={selectedCode}
          onChange={setSelectedCode}
          imageUrl={welcomeCard?.fileUrl}
          videoUrl={welcomeCard?.videoUrl}
        />
        <div
          data-fb-block-actions
          className={cn(
            "flex w-full flex-row-reverse justify-between",
            fullSizeCards ? "bg-survey-bg sticky bottom-0" : ""
          )}>
          <div>
            <SubmitButton
              buttonLabel={getLocalizedValue(welcomeCard?.buttonLabel, languageCode) || t("common.next")}
              isLastQuestion={false}
              tabIndex={0}
              type="button"
              disabled={!selectedLanguage}
              onClick={() => {
                if (selectedLanguage) onStart(selectedLanguage);
              }}
            />
          </div>
        </div>
      </div>
    </ScrollableContainer>
  );
}
