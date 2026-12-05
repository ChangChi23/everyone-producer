export function beatSearchQuery(query: string): string {
  const trimmed = query.trim();
  return /\btype beat\b/i.test(trimmed) ? trimmed : `${trimmed} type beat`;
}

export function youtubeSearchUrl(query: string): string {
  const url = new URL('https://www.youtube.com/results');
  url.searchParams.set('search_query', query);
  return url.toString();
}
