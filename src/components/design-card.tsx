import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Eye, Heart } from "lucide-react";
import type { Design } from "@/lib/types";

const count = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

export function DesignCard({ design, compact = false }: { design: Design; compact?: boolean }) {
  return (
    <article className="min-w-0">
      <Link href={`/designs/${design.slug}`} className="gallery-card">
        <div className={`gallery-art ${compact ? "aspect-[1.22]" : "aspect-[1.4]"}`}>
          <Image
            src={design.coverImage}
            alt=""
            fill
            sizes="(max-width: 679px) 100vw, (max-width: 1023px) 50vw, 390px"
          />
          <span className="gallery-tag">{design.category}</span>
          <span className="gallery-arrow"><ArrowUpRight size={19} /></span>
        </div>
        <div className="gallery-copy">
          <h3>{design.title}</h3>
          {!compact && <p className="line-clamp-2">{design.shortDescription}</p>}
          <div className="gallery-byline">
            <Image src={design.avatar} alt="" width={32} height={32} />
            <div className="min-w-0 mr-auto">
              <span className="block truncate">{design.creator}</span>
              <span className="block truncate text-xs text-neutral-600">{design.tool}</span>
            </div>
            <span><Heart size={15} />{count.format(design.likes)}<span className="sr-only"> likes</span></span>
            <span><Eye size={15} />{count.format(design.views)}<span className="sr-only"> views</span></span>
          </div>
        </div>
      </Link>
    </article>
  );
}
