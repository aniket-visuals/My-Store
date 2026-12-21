export function updateMetaTags({
  title,
  description,
  url,
  image = "https://ik.imagekit.io/nxo4uhz3l/Editors%20Hub%20store/4e2863ea-98d2-4cba-9889-c70dd57563c7.png",
  type = "website"
}: {
  title: string;
  description: string;
  url: string;
  image?: string;
  type?: string;
}) {
  document.title = title;
  
  const setMeta = (name: string, content: string, isProperty = false) => {
    const attr = isProperty ? 'property' : 'name';
    let el = document.querySelector(`meta[${attr}="${name}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };
  
  setMeta('title', title);
  setMeta('description', description);
  
  // Canonical URL
  let canonical = document.querySelector(`link[rel="canonical"]`);
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', url);
  
  // Open Graph
  setMeta('og:title', title, true);
  setMeta('og:description', description, true);
  setMeta('og:url', url, true);
  setMeta('og:image', image, true);
  setMeta('og:image:secure_url', image, true);
  setMeta('og:image:alt', title, true);
  setMeta('og:type', type, true);
  
  // Twitter
  setMeta('twitter:card', 'summary_large_image');
  setMeta('twitter:title', title);
  setMeta('twitter:description', description);
  setMeta('twitter:image', image);
  setMeta('twitter:url', url);
}
