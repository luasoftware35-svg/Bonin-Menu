"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { isLocalMenuImage } from "@/lib/menu-image";
import { PHOTO_FIT } from "@/lib/photo";

type MenuProductImageProps = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

function withCacheBust(path: string) {
  const base = path.split("?")[0]!;
  return `${base}?v=2`;
}

/** Yerel /menu görselleri native img (BrandLogo gibi); uzak URL Next Image. */
export function MenuProductImage({
  src,
  alt,
  className = PHOTO_FIT,
  sizes,
  priority,
}: MenuProductImageProps) {
  const [resolvedSrc, setResolvedSrc] = useState(src);
  const [retried, setRetried] = useState(false);

  useEffect(() => {
    setResolvedSrc(src);
    setRetried(false);
  }, [src]);

  if (isLocalMenuImage(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={resolvedSrc}
        alt={alt}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        loading={priority ? "eager" : "lazy"}
        onError={() => {
          if (!retried && isLocalMenuImage(src)) {
            setRetried(true);
            setResolvedSrc(withCacheBust(src));
          }
        }}
        className={`absolute inset-0 h-full w-full ${className}`}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}