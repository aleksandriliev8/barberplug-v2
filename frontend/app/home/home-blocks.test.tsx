import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as gallery from "~/gallery/gallery-api";
import * as hours from "~/hours/hours-api";
import { renderAt } from "~/test/render-at";

import { GalleryTeaser, VisitBlock } from "./home-blocks";

vi.mock("~/gallery/gallery-api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("~/gallery/gallery-api")>()),
  listGallery: vi.fn(),
}));
vi.mock("~/hours/hours-api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("~/hours/hours-api")>()),
  loadOpeningHours: vi.fn(),
}));

const listGallery = vi.mocked(gallery.listGallery);
const loadOpeningHours = vi.mocked(hours.loadOpeningHours);

function photo(id: string): gallery.GalleryImage {
  return {
    id,
    captionBg: null,
    captionEn: `Cut ${id}`,
    thumbUrl: `https://cdn.test/${id}/thumb.webp`,
    thumbWidth: 720,
    thumbHeight: 900,
    largeUrl: `https://cdn.test/${id}/large.webp`,
    largeWidth: 1600,
    largeHeight: 2000,
  };
}

describe("GalleryTeaser", () => {
  beforeEach(() => {
    listGallery.mockReset();
  });

  it("shows the first 4 photos in the Owner's order and links to the Gallery", async () => {
    listGallery.mockResolvedValue(["a", "b", "c", "d", "e", "f"].map(photo));
    renderAt("/en", GalleryTeaser);

    expect(await screen.findByRole("img", { name: "Cut a" })).toBeInTheDocument();
    expect(screen.getAllByRole("img")).toHaveLength(4);
    expect(screen.queryByRole("img", { name: "Cut e" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See the gallery" })).toHaveAttribute("href", "/en/gallery");
  });

  it("is left out when there are no photos or the API is down", async () => {
    listGallery.mockRejectedValue(new Error("offline"));
    renderAt("/en", GalleryTeaser);

    await vi.waitFor(() => expect(listGallery).toHaveBeenCalled());
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});

describe("VisitBlock", () => {
  it("shows the address, the hours summary and a link to Location", async () => {
    loadOpeningHours.mockResolvedValue({
      today: "2026-12-01",
      weekly: hours.WEEKDAYS.map((day) => ({ day, opens: "09:00", closes: "19:00" })),
      specialDays: [],
    });
    renderAt("/bg", VisitBlock);

    expect(await screen.findByText("Пон–Нед 09:00–19:00")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Как да стигнете и работно време" })).toHaveAttribute(
      "href",
      "/bg/location",
    );
  });
});
