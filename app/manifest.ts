import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TableTap · Smart Restaurant OS",
    short_name: "TableTap",
    description:
      "Scan · Pay · Done — QR table ordering, live kitchen display, and instant checkout.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#051A18",
    theme_color: "#0B3B36",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  }
}
