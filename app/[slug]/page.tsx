import Link from "next/link";
import { notFound } from "next/navigation";
import { FALLBACK_PAGES, getPageBySlug } from "@/lib/wordpress";

export function generateStaticParams() {
  return FALLBACK_PAGES.map((page) => ({ slug: page.slug }));
}

type SlugPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function DynamicPage({ params }: SlugPageProps) {
  const { slug } = await params;
  const { page, isFallback } = await getPageBySlug(slug);

  if (!page) {
    notFound();
  }

  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif", maxWidth: "760px" }}>
      <p style={{ marginBottom: "1rem" }}>
        <Link href="/">← Retour à l’accueil</Link>
      </p>
      <h1>{page.title}</h1>
      {isFallback && (
        <p style={{ fontSize: "0.9rem", opacity: 0.75 }}>
          Aperçu de secours (aucun endpoint WordPress HTTPS configuré)
        </p>
      )}
      {page.content ? (
        <div dangerouslySetInnerHTML={{ __html: page.content }} />
      ) : (
        <p>Aucun contenu renseigné pour cette page dans WordPress.</p>
      )}
    </main>
  );
}