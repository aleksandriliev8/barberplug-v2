import { SectionPage } from "~/components/section-page";
import { GalleryGrid } from "~/gallery/gallery-grid";
import { pageMeta } from "~/i18n/meta";

import type { Route } from "./+types/gallery";

export function meta({ params }: Route.MetaArgs) {
  return pageMeta("gallery", params.lang);
}

export default function Page() {
  return (
    <SectionPage id="gallery">
      <GalleryGrid />
    </SectionPage>
  );
}
