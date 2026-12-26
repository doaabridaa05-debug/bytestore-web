export type PageNode = {
  title: string;
  slug: string;
  content?: string;
};

export type SiteData = {
  title: string;
  description: string;
  pages: PageNode[];
  isFallback: boolean;
};

const SITE_QUERY = `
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

const PAGE_BY_SLUG_QUERY = `
  query PageBySlug($slug: ID!) {
    page(id: $slug, idType: URI) {
      title
      slug
      content
    }
  }
`;

export const FALLBACK_PAGES: PageNode[] = [
  {
    title: "Contact",
    slug: "contact",
    content: "<p>Atelier ByteStore — Support matériel, devis et prise de rendez-vous.</p>",
  },
  {
    title: "À propos",
    slug: "a-propos",
    content: "<p>ByteStore sélectionne et teste des PC portables, composants et périphériques.</p>",
  },
  {
    title: "Accueil",
    slug: "accueil",
    content: "<p>Bienvenue sur ByteStore, votre vitrine Headless WordPress + Next.js.</p>",
  },
  {
    title: "Mon compte",
    slug: "mon-compte",
    content: "<p>Espace client : suivi des commandes, factures et préférences.</p>",
  },
  {
    title: "Commande",
    slug: "commande",
    content: "<p>Récapitulatif de commande et validation du paiement.</p>",
  },
  {
    title: "Panier",
    slug: "panier",
    content: "<p>Votre panier est prêt pour la synchronisation avec WooCommerce.</p>",
  },
  {
    title: "Boutique",
    slug: "boutique",
    content: "<p>Catalogue des PC portables, SSD, cartes graphiques et périphériques.</p>",
  },
];

export const FALLBACK_SITE: SiteData = {
  title: "ByteStore",
  description: "PC portables, composants et périphériques testés à l'atelier",
  pages: FALLBACK_PAGES,
  isFallback: true,
};

function decodeEntities(value: string): string {
  return value
    .replaceAll("&#039;", "'")
    .replaceAll("&rsquo;", "’")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&");
}

function getRemoteEndpoint(): string | null {
  const endpoint = process.env.WORDPRESS_GRAPHQL_ENDPOINT;
  if (!endpoint) return null;
  if (endpoint.includes("localhost") || endpoint.includes("127.0.0.1")) {
    return null;
  }
  return endpoint;
}

async function fetchGraphQL<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T | null> {
  const endpoint = getRemoteEndpoint();
  if (!endpoint) return null;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
      next: { revalidate: 60 },
    });

    if (!res.ok) return null;
    const json = await res.json();
    if (json?.errors) return null;
    return (json?.data as T) ?? null;
  } catch {
    return null;
  }
}

export async function getSiteData(): Promise<SiteData> {
  type SiteResponse = {
    generalSettings?: { title?: string; description?: string };
    pages?: { nodes?: PageNode[] };
  };

  const data = await fetchGraphQL<SiteResponse>(SITE_QUERY);
  if (!data) return FALLBACK_SITE;

  const pages =
    data.pages?.nodes && data.pages.nodes.length > 0
      ? data.pages.nodes
      : FALLBACK_PAGES;

  return {
    title: decodeEntities(data.generalSettings?.title ?? FALLBACK_SITE.title),
    description: decodeEntities(
      data.generalSettings?.description ?? FALLBACK_SITE.description
    ),
    pages,
    isFallback: false,
  };
}

export async function getPageBySlug(slug: string): Promise<{
  page: PageNode | null;
  isFallback: boolean;
}> {
  type PageResponse = {
    page?: PageNode | null;
  };

  const data = await fetchGraphQL<PageResponse>(PAGE_BY_SLUG_QUERY, { slug });
  if (data?.page) {
    return { page: data.page, isFallback: false };
  }

  const fallbackPage =
    FALLBACK_PAGES.find((p) => p.slug === slug) ?? null;

  return { page: fallbackPage, isFallback: true };
}