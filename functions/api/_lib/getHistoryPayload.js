// Cloudflare Pages Functions run on the Workers runtime (V8 isolates) -
// there is no filesystem access at request time, unlike Vercel's Node
// runtime. Static data has to be imported at build time instead, so the
// Functions bundler (esbuild, via Wrangler) inlines it directly into the
// compiled Worker script. That script is never served to clients - only
// its HTTP responses are - so this preserves the same guarantee as before:
// a free-tier visitor's browser only ever receives the sliced JSON, never
// the raw data file.
//
// Files/folders prefixed with "_" under /functions are excluded from
// Cloudflare Pages' file-based routing, mirroring the same convention used
// for api/_lib on the old Vercel setup - this file is shared code, not a route.
import lotoHistory from '../../../data/lotoHistory.json';
import { sliceHistoryForTier } from './historySlicer.js';

export function getHistoryPayload(rawTierHeader) {
  return sliceHistoryForTier(lotoHistory, rawTierHeader);
}
