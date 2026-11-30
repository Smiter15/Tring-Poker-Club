import type { APIRoute } from 'astro';
import { supabase } from '../db/supabase';

const site = 'https://tringpokerclub.com';

const location = (path: string) =>
  `<url><loc>${site}${path}</loc></url>`;

export const GET: APIRoute = async () => {
  const [games, players, seasons] = await Promise.all([
    supabase.from('games').select('slug'),
    supabase.from('players').select('slug'),
    supabase.from('seasons').select('slug'),
  ]);

  const error = games.error ?? players.error ?? seasons.error;
  if (error) throw new Error(`Could not generate sitemap: ${error.message}`);

  const paths = [
    '/',
    '/games/',
    ...(games.data ?? []).map(({ slug }) => `/games/${slug}/`),
    '/players/',
    ...(players.data ?? []).map(({ slug }) => `/players/${slug}/`),
    '/privacy/',
    '/seasons/',
    ...(seasons.data ?? []).flatMap(({ slug }) => [
      `/seasons/${slug}/`,
      `/seasons/${slug}/review/`,
    ]),
  ];

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map(location),
    '</urlset>',
  ].join('');

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
