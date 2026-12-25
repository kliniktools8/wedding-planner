import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
    return {
        id: "/",
        name: "Wedding Planner",
        short_name: "Wedding Planner",
        description:
            "Rencanakan hari bahagia Anda dengan tenang, rapi, dan terorganisir bersama pasangan.",
        start_url: "/",
        display: "standalone",
        background_color: "#FAF9F6",
        theme_color: "#0F3D2E",
        lang: "id",
        icons: [
            {
                src: "/icon-192.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/icon-512.png",
                sizes: "512x512",
                type: "image/png",
            },
        ],
    };
}