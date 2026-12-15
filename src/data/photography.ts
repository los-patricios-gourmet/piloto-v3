import approved from "./approved-photos.json";
import type { PhotoContext, PhotoFrame } from "./photo-frame";

export type ApprovedPhoto = {
  id: string;
  origin: string;
  permission: "public-repository" | "public-website";
  authorizationReference: string;
  sha256: string;
  src: string;
  small?: string;
  smallWidth?: number;
  width: number;
  height: number;
  contexts: PhotoContext[];
  frame: PhotoFrame;
  associations: string[];
};

export const approvedPhotos: readonly ApprovedPhoto[] =
  approved as ApprovedPhoto[];
const fallback: Record<string, string> = {
  "caviar-lata": "caviar",
  "chica-caviar": "caviar",
  "foie-entero": "foie-gras",
  foie: "foie-gras",
  trufa: "trufas",
  "trufa-congelada": "trufas",
  "trufa-pasta": "trufas",
  wagyu: "wagyu",
};

export function photo(id: string) {
  const asset = approvedPhotos.find((entry) => entry.id === id);
  if (asset)
    return {
      id,
      src: asset.src,
      small: asset.small,
      smallWidth: asset.smallWidth,
      sourceWidth: asset.width,
      illustrative: false,
      frame: asset.frame,
    };
  const category = fallback[id];
  return {
    id,
    src: category ? `/images/${category}-review-1280.webp` : null,
    small: category ? `/images/${category}-review-640.webp` : undefined,
    sourceWidth: 1280,
    illustrative: true,
  };
}

export function logoAsset() {
  return (
    photo("logo-los-patricios").src ??
    "/brand/logo-horizontal-light-transparent.png"
  );
}
