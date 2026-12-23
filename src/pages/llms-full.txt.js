import { getPosts, isoDate } from '../lib/posts';
import { fullLinks } from '../lib/text.mjs';

export async function GET() {
  const posts = await getPosts();
  return new Response(posts.map((p) => `# ${p.data.title}\n\nEfe Amadasun, ${isoDate(p.data.date)}\nhttps://efeamadasun.com/${p.id}/\n\n${fullLinks(p.body.trim())}\n`).join('\n---\n\n'));
}
