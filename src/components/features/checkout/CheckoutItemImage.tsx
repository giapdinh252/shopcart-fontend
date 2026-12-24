import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

export default function CheckoutItemImage({ name, image, fallback }: {
  name: string;
  image?: string;
  fallback?: string;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const src = [image, fallback].find((url) => url?.trim() && !failed.includes(url));

  return (
    <div className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-card bg-surface-muted">
      {src ? (
        <Image
          key={src}
          src={src}
          alt={name}
          fill
          sizes="64px"
          className="object-contain"
          onError={() => setFailed((previous) => [...previous, src])}
        />
      ) : (
        <span role="img" aria-label={`${name} chưa có ảnh`}>
          <ImageOff aria-hidden="true" className="h-5 w-5 text-ink-muted" />
        </span>
      )}
    </div>
  );
}
