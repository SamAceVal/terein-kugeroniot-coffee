import Image from "next/image";
import { PHOTOS, type PhotoKey } from "@/lib/photos";

export function Photo({ name, sizes = "100vw", preload, className, style }: { name: PhotoKey; sizes?: string; preload?: boolean; className?: string; style?: React.CSSProperties }) {
  const p = PHOTOS[name];
  return <Image src={p.src} width={p.width} height={p.height} alt={p.alt} sizes={sizes} preload={preload} fetchPriority={preload ? "high" : undefined} className={className} style={style} />;
}
