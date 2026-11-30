import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as api from "~/content/editable-texts";
import { ApiError } from "~/lib/api";

import { TextEditor } from "./text-editor";

vi.mock("~/content/editable-texts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("~/content/editable-texts")>()),
  saveText: vi.fn(),
  resetText: vi.fn(),
}));

const saveText = vi.mocked(api.saveText);
const resetText = vi.mocked(api.resetText);

function setup(changed?: api.Wording) {
  const onSaved = vi.fn();
  const onError = vi.fn();
  render(<TextEditor textKey="home.headline" changed={changed} onSaved={onSaved} onError={onError} />);
  const form = screen.getByRole("form", { name: "Headline" });
  return { onSaved, onError, form };
}

describe("TextEditor", () => {
  beforeEach(() => {
    saveText.mockReset();
    resetText.mockReset();
  });

  it("starts from the default wording and saves both languages trimmed", async () => {
    const user = userEvent.setup();
    saveText.mockResolvedValue();
    const { form, onSaved } = setup();

    expect(within(form).getByText("Default wording")).toBeInTheDocument();
    const english = within(form).getByLabelText("English");
    expect(english).toHaveValue("Sharp cuts. No compromise.");

    await user.clear(english);
    await user.type(english, "  Fresh cuts  ");
    await user.click(within(form).getByRole("button", { name: "Save" }));

    expect(saveText).toHaveBeenCalledWith("home.headline", {
      bg: "Прецизно подстригване. Без компромиси.",
      en: "Fresh cuts",
    });
    expect(onSaved).toHaveBeenCalledWith("home.headline", expect.objectContaining({ en: "Fresh cuts" }));
  });

  it("asks for both languages before saving", async () => {
    const user = userEvent.setup();
    const { form } = setup();

    await user.clear(within(form).getByLabelText("Bulgarian"));
    await user.click(within(form).getByRole("button", { name: "Save" }));

    expect(within(form).getByText("Enter the text in this language.")).toBeInTheDocument();
    expect(saveText).not.toHaveBeenCalled();
  });

  it("shows the server's length error on the right field", async () => {
    const user = userEvent.setup();
    saveText.mockRejectedValue(new ApiError(400, "validation_failed", { en: "too_long" }));
    const { form } = setup();

    await user.click(within(form).getByRole("button", { name: "Save" }));

    expect(await within(form).findByText("This text is too long.")).toBeInTheDocument();
  });

  it("resets a changed text after confirmation", async () => {
    const user = userEvent.setup();
    resetText.mockResolvedValue();
    const { form, onSaved } = setup({ bg: "Нов", en: "New" });

    expect(within(form).getByLabelText("English")).toHaveValue("New");
    await user.click(within(form).getByRole("button", { name: "Reset to default" }));
    await user.click(screen.getByRole("button", { name: "Reset text" }));

    expect(resetText).toHaveBeenCalledWith("home.headline");
    expect(onSaved).toHaveBeenCalledWith("home.headline", undefined);
    expect(within(form).getByLabelText("English")).toHaveValue("Sharp cuts. No compromise.");
  });
});
