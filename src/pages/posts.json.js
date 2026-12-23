// Every post's address, for the "Roll the dice" link on post pages.
import { getPosts } from '../lib/posts';
export const GET = async () => new Response(JSON.stringify((await getPosts()).map((p) => `/${p.id}/`)), { headers: { 'Content-Type': 'application/json' } });
