import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";

import { BookNowLink } from "~/components/book-now-link";
import { shopAddress } from "~/config/shop";
import { captionFor, listGallery, type GalleryImage } from "~/gallery/gallery-api";
import { summarizeWeek } from "~/hours/format";
import { useOpeningHours } from "~/hours/use-opening-hours";
import { useLocale, useMessages } from "~/i18n/use-locale";

/** How many photos the Home page shows: the first ones in the Owner's Gallery order. */
export const TEASER_PHOTOS = 4;

const textLink =
  "type-label inline-flex min-h-12 items-center gap-2 underline-offset-8 transition-colors duration-150 hover:underline";

/** The first Gallery photos. Hidden while loading, when empty, or when the API is down. */
export function GalleryTeaser() {
  const locale = useLocale();
  const t = useMessages();
  const [images, setImages] = useState<GalleryImage[]>([]);

  useEffect(() => {
    let active = true;
    listGallery()
      .then((all) => {
        if (active) setImages(all.slice(0, TEASER_PHOTOS));
      })
      .catch(() => {
        // Nothing to show; the rest of Home still works.
      });
    return () => {
      active = false;
    };
  }, []);

  if (images.length === 0) return null;

  return (
    <section aria-labelledby="teaser-title" className="surface-light bg-bg text-fg">
      <div className="container-page section-pad">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="teaser-title" className="type-heading text-h2">
            {t.homeBlocks.galleryTitle}
          </h2>
          <Link to={`/${locale}/gallery`} className={textLink}>
            {t.homeBlocks.seeGallery}
            <ArrowRight aria-hidden="true" size={16} strokeWidth={1.5} />
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {images.map((image) => (
            <li key={image.id}>
              <img
                src={image.thumbUrl}
                width={image.thumbWidth}
                height={image.thumbHeight}
                alt={captionFor(image, locale) ?? t.gallery.altFallback}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Address and the weekly hours summary, with a link to Location. */
export function VisitBlock() {
  const locale = useLocale();
  const t = useMessages();
  const { state } = useOpeningHours();

  return (
    <section aria-labelledby="visit-title" className="border-t border-border">
      <div className="container-page section-pad grid gap-8 md:grid-cols-2">
        <h2 id="visit-title" className="type-heading text-h2">
          {t.homeBlocks.visitTitle}
        </h2>
        <div>
          <address className="not-italic">{shopAddress(locale)}</address>
          {state.status === "ready" && (
            <p className="mt-2 text-fg-muted">{summarizeWeek(state.hours.weekly, locale)}</p>
          )}
          <Link to={`/${locale}/location`} className={`${textLink} mt-6`}>
            {t.homeBlocks.seeLocation}
            <ArrowRight aria-hidden="true" size={16} strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** The closing call to action: Book Now (opens Fresha). */
export function BookBlock() {
  const t = useMessages();

  return (
    <section aria-labelledby="book-title" className="border-t border-border">
      <div className="container-page section-pad flex flex-col items-start gap-6">
        <h2 id="book-title" className="type-heading max-w-[16ch] text-h1">
          {t.homeBlocks.bookTitle}
        </h2>
        <p className="max-w-[48ch] text-fg-muted">{t.homeBlocks.bookBody}</p>
        <BookNowLink className="mt-4" />
      </div>
    </section>
  );
}
