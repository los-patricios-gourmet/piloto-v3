export type Photo = {
  src: string | null;
  small?: string;
  sourceWidth?: number;
  illustrative: boolean;
};
export function Visual({
  image,
  alt,
  eager,
  position,
  fit,
}: {
  image: Photo;
  alt: string;
  eager?: boolean;
  position?: string;
  fit?: string;
}) {
  if (!image.src)
    return (
      <div
        className="photo-placeholder"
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
      src={image.src}
      srcSet={
        image.small
          ? `${image.small} 640w, ${image.src} ${image.sourceWidth ?? 1500}w`
          : undefined
      }
      sizes={image.small ? "(max-width: 680px) 100vw, 60vw" : undefined}
      alt={image.illustrative ? `${alt} · imagen ilustrativa` : alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      style={{
        objectPosition: position,
        objectFit: fit === "contain" ? "contain" : undefined,
      }}
    />
  );
}
