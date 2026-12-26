import Link from "next/link";
import { getSiteData } from "@/lib/wordpress";

export default async function HomePage() {
  const site = await getSiteData();

  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif", maxWidth: "760px" }}>
      <h1>{site.title}</h1>
      <p>{site.description}</p>
      {site.isFallback && (
        <p style={{ fontSize: "0.9rem", opacity: 0.75 }}>
          Aperçu de secours (aucun endpoint WordPress HTTPS configuré)
        </p>
      )}
      <h2>Pages WordPress</h2>
      <ul>
        {site.pages.map((page) => (
          <li key={page.slug} style={{ marginBottom: "0.4rem" }}>
            <Link href={`/${page.slug}`}>{page.title}</Link> (/{page.slug})
          </li>
        ))}
      </ul>
    </main>
  );
}