import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "~/lib/api";
import { renderAt } from "~/test/render-at";

import * as api from "./contact-api";
import { ContactForm } from "./contact-form";

vi.mock("./contact-api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./contact-api")>()),
  sendContactMessage: vi.fn(),
}));

const sendContactMessage = vi.mocked(api.sendContactMessage);

async function fillIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Name"), "Ivan");
  await user.type(screen.getByLabelText("Email"), "ivan@example.com");
  await user.type(screen.getByLabelText("Message"), "Do you cut kids' hair?");
}

describe("ContactForm", () => {
  beforeEach(() => {
    sendContactMessage.mockReset();
  });

  it("sends the message with the page's language and thanks the Visitor", async () => {
    const user = userEvent.setup();
    sendContactMessage.mockResolvedValue();
    renderAt("/en/help", ContactForm);

    await fillIn(user);
    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(sendContactMessage).toHaveBeenCalledWith({
      name: "Ivan",
      email: "ivan@example.com",
      phone: "",
      message: "Do you cut kids' hair?",
      locale: "en",
      website: "",
    });
    expect(await screen.findByText("Thank you!")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Send another message" }));
    expect(screen.getByLabelText("Name")).toHaveValue("");
  });

  it("asks for the required fields before sending", async () => {
    const user = userEvent.setup();
    renderAt("/bg/help", ContactForm);

    await user.click(screen.getByRole("button", { name: "Изпрати съобщението" }));

    expect(screen.getAllByText("Моля, попълнете това поле.")).toHaveLength(3);
    expect(sendContactMessage).not.toHaveBeenCalled();
  });

  it("keeps the typed text when sending fails", async () => {
    const user = userEvent.setup();
    sendContactMessage.mockRejectedValue(new ApiError(0, "network"));
    renderAt("/en/help", ContactForm);

    await fillIn(user);
    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("could not be sent");
    expect(screen.getByLabelText("Message")).toHaveValue("Do you cut kids' hair?");
  });

  it("explains the hourly limit and shows field problems from the server", async () => {
    const user = userEvent.setup();
    sendContactMessage
      .mockRejectedValueOnce(new ApiError(400, "validation_failed", { email: "invalid" }))
      .mockRejectedValueOnce(new ApiError(429, "too_many_messages"));
    renderAt("/en/help", ContactForm);

    await fillIn(user);
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("Please check this.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Too many messages");
  });
});
