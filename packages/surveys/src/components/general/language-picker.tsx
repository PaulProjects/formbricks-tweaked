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
  heading: string;
  languages: TSurveyLanguage[];
  fullSizeCards: boolean;
  choiceShortcuts: boolean;
  onSelect: (language: TSurveyLanguage) => void;
}

export function LanguagePicker({
  heading,
  languages,
  fullSizeCards,
  choiceShortcuts,
  onSelect,
}: LanguagePickerProps) {
  const [selectedCode, setSelectedCode] = useState<string>();
  const selectedLanguage = languages.find(({ language }) => language.code === selectedCode);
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
          headline={heading}
          options={languages.map(({ language: { code } }) => ({
            id: code,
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
