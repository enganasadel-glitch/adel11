import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/PageShell";
export const Route = createFileRoute("/map")({
  head: () => ({ meta: [{ title: "map | FIRST RESPONSE 911" }, { name: "description", content: "FIRST RESPONSE 911 — map (coming soon)." }, { property: "og:title", content: "FIRST RESPONSE 911 — map" }, { property: "og:description", content: "Coming soon." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <PageShell><p className="py-20 text-center">قريباً — Coming soon. <Link to="/demo" className="underline">Demo</Link></p></PageShell>,
});
