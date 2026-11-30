import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SectionPage } from "~/components/section-page";
import LearnMore from "~/routes/learn-more";
import { renderAt } from "~/test/render-at";

import * as api from "./editable-texts";
import { paragraphs } from "./editable-texts";

vi.mock("./editable-texts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./editable-texts")>()),
  loadChangedTexts: vi.fn(),
}));

const loadChangedTexts = vi.mocked(api.loadChangedTexts);

function HelpPage() {
  return <SectionPage id="help" />;
}

describe("Editable Texts on public pages", () => {
  beforeEach(() => {
    loadChangedTexts.mockReset();
  });

  it("replaces the default with the Owner's wording in the page's language", async () => {
    loadChangedTexts.mockResolvedValue({ "help.lead": { bg: "Пишете ни по всяко време.", en: "Write any time." } });
    renderAt("/bg/help", HelpPage);

    // The default is there first (it is also what the prerendered page contains).
    expect(screen.getByText("Имате въпрос? Пишете ни.")).toBeInTheDocument();
    expect(await screen.findByText("Пишете ни по всяко време.")).toBeInTheDocument();
  });

  it("keeps the default wording when the API is down", async () => {
    loadChangedTexts.mockRejectedValue(new Error("offline"));
    renderAt("/en/help", HelpPage);

    await vi.waitFor(() => expect(loadChangedTexts).toHaveBeenCalled());
    expect(screen.getByText("Questions? Send us a message.")).toBeInTheDocument();
  });

  it("splits the Learn More story into paragraphs", async () => {
    loadChangedTexts.mockResolvedValue({
      "learnMore.storyBody": { bg: "Едно.\n\nДве.", en: "First part.\n\nSecond part." },
    });
    renderAt("/en/learn-more", LearnMore);

    expect(await screen.findByText("First part.")).toBeInTheDocument();
    expect(screen.getByText("Second part.").tagName).toBe("P");
  });
});

describe("paragraphs", () => {
  it("drops empty lines and extra spaces", () => {
    expect(paragraphs("  One.\n\n\n  Two.  \n \n")).toEqual(["One.", "Two."]);
    expect(paragraphs("Line one\nline two")).toEqual(["Line one\nline two"]);
  });
});
