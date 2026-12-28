// coreframecloud.com/* -> https://www.coreframecloud.com (same path + query), 301.
// Replaces the apex redirect Vercel used to do (29 Dec 2026).
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = "https:";
    url.hostname = "www.coreframecloud.com";
    url.port = "";
    return new Response(null, { status: 301, headers: { Location: url.toString(), "Cache-Control": "public, max-age=3600" } });
  },
};
