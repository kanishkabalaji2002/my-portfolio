import { SiteNavIframeShell } from "@/components/SiteNavIframeShell";

export default function PlayPage() {
  return (
    <SiteNavIframeShell
      title="Articles"
      src="/play.html?embed=1"
      allow="autoplay"
    />
  );
}
