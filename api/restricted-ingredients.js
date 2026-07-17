/**
 * Vercel Serverless Function: Restricted Ingredients Lookup
 * Proxies 화장품 사용제한 원료정보 API from data.go.kr
 *
 * Endpoint: GET /api/restricted-ingredients?name=<standard_name>&pageNo=1&numOfRows=20
 */

const API_ENDPOINT =
  "https://apis.data.go.kr/1471000/CsmtcsUseRstrcInfoService/getCsmtcsUseRstrcInfo";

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
    console.error("[restricted-ingredients] DATA_GO_KR_API_KEY is not configured");
    return res.status(500).json({ success: false, error: "Server configuration error" });
  }

  const serviceKey = decodeURIComponent(apiKeyRaw);

  // Parse query params
  const { name, pageNo = "1", numOfRows = "20" } = req.query;

  if (!name || name.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: "Missing required query parameter: name (ingredient standard name)",
    });
  }

  // Build upstream URL
  const params = new URLSearchParams({
    serviceKey,
    type: "json",
    pageNo: String(pageNo),
    numOfRows: String(numOfRows),
    STDR_NM: name.trim(),
  });

  const url = `${API_ENDPOINT}?${params.toString()}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const upstream = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!upstream.ok) {
      console.error(
        `[restricted-ingredients] Upstream returned ${upstream.status}: ${upstream.statusText}`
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
        "[restricted-ingredients] Unexpected response shape:",
        JSON.stringify(data)
      );
      return res.status(502).json({
        success: false,
        error: "Unexpected response from upstream API",
      });
    }

    const totalCount = body.totalCount ?? 0;
    const items = body.items ?? [];

    const restricted = (Array.isArray(items) ? items : [items]).map((item) => ({
      stdName: item.STDR_NM ?? "",
      engName: item.ENG_NM ?? "",
      restrictionType: item.RSTRC_TYPE ?? "",
      maxLimit: item.MIX_LMTQY ?? "",
      country: item.APLY_CNTRY ?? "",
      conditions: item.RSTRC_CNDTN ?? "",
    }));

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=600");
    return res.status(200).json({ success: true, totalCount, restricted });
  } catch (err) {
    if (err.name === "AbortError") {
      console.error("[restricted-ingredients] Upstream request timed out");
      return res.status(504).json({ success: false, error: "Upstream API timed out" });
    }
    console.error("[restricted-ingredients] Unexpected error:", err);
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
};
