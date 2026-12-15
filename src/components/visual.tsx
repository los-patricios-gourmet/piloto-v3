import {
  initialFrame,
  type PhotoContext,
  type PhotoFrame,
} from "@/data/photo-frame";

export type Photo = {
  id?: string;
  frame?: PhotoFrame;
  src: string | null;
  small?: string;
  smallWidth?: number;
  sourceWidth?: number;
  illustrative: boolean;
};
export function Visual({
  image,
  alt,
  eager,
  position,
  fit,
  context,
  frame,
}: {
  image: Photo;
  alt: string;
  eager?: boolean;
  position?: string;
  fit?: string;
  context?: PhotoContext;
  frame?: PhotoFrame;
}) {
  const crop =
    frame ??
    (context === "product" && image.id
      ? initialFrame(image.id, context)
      : image.frame) ??
    (context && image.id ? initialFrame(image.id, context) : undefined);
  if (!image.src)
    return (
      <div
        className="photo-placeholder"
        data-photo-id={image.id}
        role="img"
        aria-label={alt + " · imagen sin publicar"}
      >
        <span>
          <small>Los Patricios Gourmet</small>
          <em>{alt}</em>
          <small>Imagen por confirmar</small>
        </span>
      </div>
    );
  return (
    <img
      data-photo-id={image.id}
      src={image.src}
      srcSet={
        image.small
          ? `${image.small} ${image.smallWidth ?? 640}w, ${image.src} ${image.sourceWidth ?? 1500}w`
          : undefined
      }
      sizes={image.small ? "(max-width: 680px) 100vw, 60vw" : undefined}
      alt={
        image.illustrative
          ? `${crop?.alt || alt} · imagen ilustrativa`
          : crop?.alt || alt
      }
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      style={{
        objectPosition:
          position ?? (crop ? `${crop.x}% ${crop.y}%` : undefined),
        objectFit: fit === "contain" || fit === "cover" ? fit : crop?.fit,
      }}
    />
  );
}
