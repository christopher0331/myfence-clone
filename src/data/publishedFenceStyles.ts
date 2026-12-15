/**
 * Fence styles published on /fence-styles. The index page and the video
 * estimate picker both read this list so a new style is not invented here.
 */
export type PublishedFenceStyle = {
  img: string;
  title: string;
  desc: string;
  link: string;
  badge?: string;
};

export const publishedFenceStyles: PublishedFenceStyle[] = [
  { img: "/lovable-uploads/4b59fcdd-ded2-42f1-bb1c-9eb01268a427.png", title: "Picture Frame Fence", desc: "Refined border trim framing each panel for a premium look.", link: "/fence-styles/picture-frame-fence", badge: "Most Popular" },
  { img: "/lovable-uploads/dca011a1-b730-4b73-b631-80847936dfcd.png", title: "3 Rail Picture Frame Fence", desc: "Three horizontal rails add strength and architectural detail.", link: "/fence-styles/3-rail-picture-frame-fence" },
  { img: "https://ik.imagekit.io/xft9mcl5v/service-area-photos/Kent/Kent-3-Rail-Fence-2.webp", title: "3-Rail Ranch Fence", desc: "6x6 pressure treated posts with three pressure treated 2x8 horizontal rails — classic post-and-rail boundary fencing for driveways, property lines, and large lots.", badge: "Open Style", link: "/fence-styles/3-rail-ranch-fence" },
  { img: "https://ik.imagekit.io/xft9mcl5v/hero-images/Modified-Full-Panel-Hero.webp", title: "Modified Full Panel Fence", desc: "Similar components to our popular picture frame fence but missing the bottom trim.", badge: "HOA Friendly", link: "/fence-styles/modified-picture-frame-fence" },
  { img: "/lovable-uploads/7f3fe64f-1dd1-4d94-b585-bf9cb4ae1bd6.png", title: "Craftsman Style Fence", desc: "Distinctive craftsman accents with open top detailing.", link: "/fence-styles/craftsman-style-fence" },
  { img: "/lovable-uploads/8f73dbbc-942c-4ab6-9fda-bb95aa702af4.png", title: "Horizontal Lattice Fence", desc: "Horizontal lattice with craftsman foundation, 5/8 inch thick strips, and stainless steel fasteners.", link: "/fence-styles/horizontal-lattice-fence" },
  { img: "/lovable-uploads/641f2848-38da-4ddc-aeae-4d93503830ca.png", title: "Solid Board Fence", desc: "Budget-friendly option with 2 rails and stainless steel fasteners. Most economical choice.", badge: "Budget Option", link: "/fence-styles/solid-board-fence" },
  { img: "https://ik.imagekit.io/xft9mcl5v/hero-images/Shadow-Box-Hero.webp", title: "Shadow Box Fence", desc: "The 'good neighbor' fence — alternating cedar boards make both sides look identical and finished, with airflow between staggered panels.", badge: "Good Neighbor", link: "/fence-styles/shadow-box-fence" },
  { img: "/lovable-uploads/1d91d676-3b17-4347-9ea7-28027e05e373.png", title: "Horizontal Fence", desc: "Framed horizontal fence with center rail support for maximum durability.", badge: "Fan Favorite", link: "/fence-styles/horizontal-fence" },
  { img: "https://ik.imagekit.io/xft9mcl5v/service-area-photos/Maple-Valley/Daybreak-at-River-Ridge-Steel-Cedar-Hybrid-4.webp", title: "Cedar/Steel Hybrid Fence", desc: "26 gauge corrugated steel panels with HDP NoFade™ paint and cedar framing. Zero maintenance, ultimate privacy. Starting at $80/LF.", badge: "Premium Investment", link: "/fence-styles/cedar-steel-hybrid-fence" },
  { img: "https://ik.imagekit.io/xft9mcl5v/Webp_Converter_Folder_webp/test_input_Converted/IMG_4554.webp?updatedAt=1766269883425", title: "5' Galvanized Hogwire Fence", desc: "Strong galvanized wire panels for durable visibility and style.", link: "/fence-styles/galvanized-hogwire-fence" },
  { img: "/lovable-uploads/f729a8a5-2693-400d-96c0-a8869a528f05.png", title: "6' Black Hogwire Fence", desc: "Secure yet visually open fencing perfect for wooded properties. Cedar frame with powder-coated steel panels.", badge: "Security & Style", link: "/fence-styles/black-hogwire-fence" },
  { img: "/lovable-uploads/96fca880-7890-4f75-83cc-4a78693640a9.png", title: "3' Black Hogwire Fence", desc: "Budget-friendly option with the same open feeling. Perfect for flat terrain and wooded backdrops.", badge: "Budget Option", link: "/fence-styles/three-ft-black-hogwire-fence" },
  { img: "/lovable-uploads/be14d195-34f5-4c25-9618-a506bed8ecc1.png", title: "Picket Fence", desc: "Timeless neighborhood charm with classic pickets.", link: "/fence-styles/picket-fence" },
];

export function publishedFenceStyleTitles(): string[] {
  return publishedFenceStyles.map((style) => style.title);
}
