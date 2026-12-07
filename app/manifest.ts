import type { MetadataRoute } from "next";

// Lets employees add the app to their Home Screen (required for push on iPhone).
// Emma's page uses its own manifest (public/emma.webmanifest) so it opens on /emma.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Breakfast Board",
    short_name: "Breakfast",
    description: "Order breakfast from Emma and see your change.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f7f7",
    theme_color: "#29892f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
