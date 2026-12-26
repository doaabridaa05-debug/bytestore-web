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

export default async function HomePage() {
  const endpoint = process.env.WORDPRESS_GRAPHQL_ENDPOINT;

  if (!endpoint) {
    return (
      <main>
        <h1>Configuration manquante</h1>
        <p>Définissez WORDPRESS_GRAPHQL_ENDPOINT dans .env.local.</p>
      </main>
    );
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: QUERY }),
    next: { revalidate: 60 },
  });

  const json = await res.json();
  const title: string = json?.data?.generalSettings?.title ?? "ByteStore";
  const rawDesc: string = json?.data?.generalSettings?.description ?? "";
  const description = rawDesc.replaceAll("&#039;", "'");
  const pages: PageNode[] = json?.data?.pages?.nodes ?? [];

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
}