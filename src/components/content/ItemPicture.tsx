import type { MutaurosiriItem } from '@/data/mutaurosiri';
import { itemImageSrc } from '@/lib/mutaurosiri-utils';

/** The picture clue. Plain <img>: the art is SVG, or a small picture a reviewer added. */
export function ItemPicture({ item, className, alt = '' }: Readonly<{ item: MutaurosiriItem; className?: string; alt?: string }>) {
  return <img src={itemImageSrc(item.image)} alt={alt} width={240} height={180} className={className} />;
}
