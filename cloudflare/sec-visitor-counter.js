const ALLOWED_ORIGIN = "https://ops11141.github.io";
function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin === ALLOWED_ORIGIN ? origin : ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8"
  };
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return new Response(null, {status:204, headers:cors(origin)});
    if (request.method !== "GET" || url.pathname !== "/count") {
      return Response.json({ok:false,error:"not_found"}, {status:404, headers:cors(origin)});
    }
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS visitor_counter (id INTEGER PRIMARY KEY CHECK (id=1), count INTEGER NOT NULL DEFAULT 0, updated_at TEXT)").run();
    await env.DB.prepare("INSERT OR IGNORE INTO visitor_counter (id,count,updated_at) VALUES (1,0,datetime('now'))").run();
    let row;
    if (url.searchParams.get("hit") === "1") {
      row = await env.DB.prepare("UPDATE visitor_counter SET count=count+1, updated_at=datetime('now') WHERE id=1 RETURNING count, updated_at").first();
    } else {
      row = await env.DB.prepare("SELECT count, updated_at FROM visitor_counter WHERE id=1").first();
    }
    return Response.json({ok:true,count:Number(row.count),updated_at:row.updated_at}, {headers:cors(origin)});
  }
};
