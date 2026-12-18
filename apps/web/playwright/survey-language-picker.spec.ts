import { createId } from "@paralleldrive/cuid2";
import { expect } from "@playwright/test";
import { prisma } from "@formbricks/database";
import { test } from "./lib/fixtures";

const createMultiLanguageSurvey = async (environmentId: string, projectId: string) =>
  prisma.survey.create({
    data: {
      name: "Language picker E2E",
      type: "link",
      status: "inProgress",
      environmentId,
      metadata: { title: { default: "PMScore Erhebung", en: "PMScore Survey" } },
      languages: {
        create: ["de", "en"].map((code) => ({
          default: code === "de",
          language: { create: { code, projectId } },
        })),
      },
      blocks: [
        {
          id: createId(),
          name: "text",
          buttonLabel: { default: "Fertig", en: "Finish" },
          elements: [
            {
              id: createId(),
              type: "openText",
              inputType: "text",
              required: false,
              headline: { default: "Wie geht es Ihnen?", en: "How are you?" },
            },
          ],
        },
      ],
      endings: [{ id: createId(), type: "endScreen", headline: { default: "Danke", en: "Thanks" } }],
    },
  });

test.describe("Link survey language picker", () => {
  test.use({ locale: "de-DE" });

  test("names the options, follows the picked language and starts the survey in it", async ({
    page,
    users,
  }, testInfo) => {
    // No UI login: link surveys are public, and the login endpoint is rate limited.
    const email = `language-picker-${testInfo.workerIndex}-${Date.now()}@example.com`;
    await users.create({ email });
    const environment = await prisma.environment.findFirstOrThrow({
      where: {
        type: "production",
        project: { organization: { memberships: { some: { user: { email } } } } },
      },
    });
    const survey = await createMultiLanguageSurvey(environment.id, environment.projectId);

    await page.goto(`/s/${survey.id}`);
    await expect(page).toHaveTitle("PMScore Erhebung");

    // Before a pick everything follows the browser language (de-DE).
    await expect(page.getByRole("radiogroup", { name: "Wählen Sie eine Sprache" })).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator('label[lang="de"]')).toContainText("Deutsch");
    await expect(page.locator('label[lang="en"]')).toContainText("English");
    await expect(page.getByRole("button", { name: "Weiter" })).toBeDisabled();

    // The pick switches heading and button at once.
    await page.getByRole("radio", { name: "English" }).click();
    await expect(page.getByRole("radiogroup", { name: "Choose a language" })).toBeVisible();
    await expect(page.getByRole("radio", { name: "English" })).toBeChecked();
    await page.getByRole("button", { name: "Next" }).click();

    await expect(page.getByText("How are you?")).toBeVisible();
    await expect(page).toHaveURL(/[?&]lang=en\b/);
    await expect(page).toHaveTitle("PMScore Survey");
  });
});
