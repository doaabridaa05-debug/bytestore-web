const QUERY = `
  {
    generalSettings {
      title
      description
    }
    pages {
      nodes {
        title
        slug
      }
    }
  }
`;

type PageNode = {
  title: string;
  slug: string;
};

const FALLBACK_DATA = {
  title: "ByteStore",
  description: "PC portables, composants et périphériques testés à l'atelier",
  pages: [
    { title: "Contact", slug: "contact" },
    { title: "À propos", slug: "a-propos" },
    { title: "Accueil", slug: "accueil" },
    { title: "Mon compte", slug: "mon-compte" },
    { title: "Commande", slug: "commande" },
    { title: "Panier", slug: "panier" },
    { title: "Boutique", slug: "boutique" },
  ],
  source: "Aperçu de secours (aucun endpoint WordPress HTTPS configuré)",
};

export default async function HomePage() {
  const endpoint = process.env.WORDPRESS_GRAPHQL_ENDPOINT;

  if (!endpoint || endpoint.includes("localhost") || endpoint.includes("127.0.0.1")) {
    return (
      <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
        <h1>{FALLBACK_DATA.title}</h1>
        <p>{FALLBACK_DATA.description}</p>
        <p style={{ fontSize: "0.9rem", opacity: 0.75 }}>{FALLBACK_DATA.source}</p>
        <h2>Pages WordPress</h2>
        <ul>
          {FALLBACK_DATA.pages.map((page) => (
            <li key={page.slug}>
              {page.title} (/{page.slug})
            </li>
          ))}
        </ul>
      </main>
    );
  }

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: QUERY }),
      next: { revalidate: 60 },
    });

    const json = await res.json();
    const title: string = json?.data?.generalSettings?.title ?? FALLBACK_DATA.title;
    const rawDesc: string = json?.data?.generalSettings?.description ?? FALLBACK_DATA.description;
    const description = rawDesc.replaceAll("&#039;", "'");
    const pages: PageNode[] = json?.data?.pages?.nodes ?? FALLBACK_DATA.pages;

    return (
      <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
        <h1>{title}</h1>
        <p>{description}</p>
        <h2>Pages WordPress</h2>
        <ul>
          {pages.map((page) => (
            <li key={page.slug}>
              {page.title} (/{page.slug})
            </li>
          ))}
        </ul>
      </main>
    );
  } catch {
    return (
      <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
        <h1>{FALLBACK_DATA.title}</h1>
        <p>{FALLBACK_DATA.description}</p>
        <p style={{ fontSize: "0.9rem", opacity: 0.75 }}>{FALLBACK_DATA.source}</p>
        <h2>Pages WordPress</h2>
        <ul>
          {FALLBACK_DATA.pages.map((page) => (
            <li key={page.slug}>
              {page.title} (/{page.slug})
            </li>
          ))}
        </ul>
      </main>
    );
  }
}