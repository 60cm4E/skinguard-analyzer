/**
 * Vercel Serverless Function: Ingredient Lookup
 * Proxies 화장품 원료성분정보 API from data.go.kr
 *
 * Endpoint: GET /api/ingredient-lookup?name=<korean_name>&eng=<english_name>&pageNo=1&numOfRows=20
 */

const API_ENDPOINT =
  "https://apis.data.go.kr/1471000/CsmtcsIngdCpntInfoService01/getCsmtcsIngdCpntInfo01";

module.exports = async function handler(req, res) {
  // CORS preflight
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  // Validate API key
  const apiKeyRaw = process.env.DATA_GO_KR_API_KEY;
  if (!apiKeyRaw) {
    console.error("[ingredient-lookup] DATA_GO_KR_API_KEY is not configured");
    return res.status(500).json({ success: false, error: "Server configuration error" });
  }

  const serviceKey = decodeURIComponent(apiKeyRaw);

  // Parse query params — at least one of `name` or `eng` is required
  const { name, eng, pageNo = "1", numOfRows = "20" } = req.query;

  if ((!name || name.trim().length === 0) && (!eng || eng.trim().length === 0)) {
    return res.status(400).json({
      success: false,
      error:
        "At least one search parameter is required: name (Korean) or eng (English)",
    });
  }

  // Build upstream URL
  const params = new URLSearchParams({
    serviceKey,
    type: "json",
    pageNo: String(pageNo),
    numOfRows: String(numOfRows),
  });

  if (name && name.trim().length > 0) {
    params.set("STDR_NM", name.trim());
  }
  if (eng && eng.trim().length > 0) {
    params.set("ENG_NM", eng.trim());
  }

  const url = `${API_ENDPOINT}?${params.toString()}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const upstream = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!upstream.ok) {
      console.error(
        `[ingredient-lookup] Upstream returned ${upstream.status}: ${upstream.statusText}`
      );
      return res.status(502).json({
        success: false,
        error: `Upstream API error: ${upstream.status}`,
      });
    }

    const data = await upstream.json();

    const body = data?.body;
    if (!body) {
      console.error(
        "[ingredient-lookup] Unexpected response shape:",
        JSON.stringify(data)
      );
      return res.status(502).json({
        success: false,
        error: "Unexpected response from upstream API",
      });
    }

    const totalCount = body.totalCount ?? 0;
    const items = body.items ?? [];

    const ingredients = (Array.isArray(items) ? items : [items]).map((item) => ({
      stdName: item.STDR_NM ?? "",
      engName: item.ENG_NM ?? "",
      casNo: item.CAS_NO ?? "",
      definition: item.ORIGIN_DFNT ?? "",
      aliases: item.ALIAS_NM ?? "",
    }));

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=600");
    return res.status(200).json({ success: true, totalCount, ingredients });
  } catch (err) {
    if (err.name === "AbortError") {
      console.error("[ingredient-lookup] Upstream request timed out");
      return res.status(504).json({ success: false, error: "Upstream API timed out" });
    }
    console.error("[ingredient-lookup] Unexpected error:", err);
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
};
