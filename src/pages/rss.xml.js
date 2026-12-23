import rss from '@astrojs/rss';
import { describe, getPosts } from '../lib/posts';
import { tagline } from '../lib/site.mjs';
import { fullLinks } from '../lib/text.mjs';

export async function GET(context) {
  const posts = await getPosts();
  return rss({
    title: 'Efe Amadasun',
    description: tagline,
    site: context.site,
    customData: '<language>en</language>',
    items: posts.map((p) => ({ title: p.data.title, pubDate: p.data.date, link: `/${p.id}/`, description: describe(p), content: fullLinks(p.rendered?.html) })),
  });
}
