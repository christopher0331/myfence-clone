import type { Metadata } from "next";
import CambridgePage from "@/components/neighborhoods/CambridgePage";

export const metadata: Metadata = {
  title:
    "Cambridge Kent Fence Installation | West Hill Picture Frame | MyFence.com",
  description:
    "Fence installation in Cambridge on Kent's West Hill, near Lake Fenwick. Picture-frame cedar and steel-post fences planned around City of Kent rules and corner lots. Free quotes. (253) 455-1885.",
  alternates: {
    canonical: "https://myfence.com/service-areas/kent/cambridge",
  },
};

export default function CambridgeKentPage() {
  return <CambridgePage />;
}
