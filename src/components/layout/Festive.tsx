/**
 * Holiday decorations, switched on by `site.festive` (src/content/site.ts). 3D renders made with Higgsfield (Dec 2026)
 * in /public/images/festive: the blue Father Frost hat, the light string in the announcement bar, the footer logo.
 * Styles: `.festive-*` in components.css.
 */
import Image from "next/image";

/** Blue Father Frost hat worn by the "R" of a RaiseTalks wordmark. Parent must be `relative`. */
export function SantaHat() {
  return <Image src="/images/festive/hat.webp" alt="" width={240} height={189} sizes="40px" className="festive-hat" priority />;
}
