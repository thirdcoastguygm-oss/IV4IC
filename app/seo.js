export const siteUrl = 'https://iv4ic.vercel.app';
export const siteName = 'Independent Voters for Independent Candidates';
const defaultImage = '/images/mission-national-independence.jpg';

export function pageMetadata(path, title, description, { image = defaultImage, article = null } = {}) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: article ? 'article' : 'website',
      url: path,
      siteName,
      title,
      description,
      images: [image],
      ...(article || {}),
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
