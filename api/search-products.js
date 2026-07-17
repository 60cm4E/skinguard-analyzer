/**
 * Vercel Serverless Function: Search MFDS Cosmetics Products
 * Proxies 기능성화장품 보고품목 정보 API from data.go.kr
 *
 * Endpoint: GET /api/search-products?q=<product_name>&pageNo=1&numOfRows=20
 */

const API_ENDPOINT =
  "https://apis.data.go.kr/1471000/FtnltCosmRptPrdlstInfoService/getRptPrdlstInq";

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
    console.error("[search-products] DATA_GO_KR_API_KEY is not configured");
    return res.status(500).json({ success: false, error: "Server configuration error" });
  }

  // data.go.kr provides URL-encoded keys; decode before use
  const serviceKey = decodeURIComponent(apiKeyRaw);

  // Parse query params
  const { q, pageNo = "1", numOfRows = "20" } = req.query;

  if (!q || q.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: "Missing required query parameter: q (product search term)",
    });
  }

  // Build upstream URL
  const params = new URLSearchParams({
    serviceKey,
    type: "json",
    pageNo: String(pageNo),
    numOfRows: String(numOfRows),
    PRDUCT: q.trim(),
  });

  const url = `${API_ENDPOINT}?${params.toString()}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const upstream = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!upstream.ok) {
      console.error(
        `[search-products] Upstream returned ${upstream.status}: ${upstream.statusText}`
      );
      return res.status(502).json({
        success: false,
        error: `Upstream API error: ${upstream.status}`,
      });
    }

    const data = await upstream.json();

    // data.go.kr wraps responses in a `body` envelope
    const body = data?.body;
    if (!body) {
      console.error("[search-products] Unexpected response shape:", JSON.stringify(data));
      return res.status(502).json({
        success: false,
        error: "Unexpected response from upstream API",
      });
    }

    const totalCount = body.totalCount ?? 0;
    const items = body.items ?? [];

    // Normalize into a clean schema
    const products = (Array.isArray(items) ? items : [items]).map((item) => ({
      name: item.PRDUCT ?? "",
      company: item.BSSH_NM ?? "",
      type: item.ITEM_CD_NM ?? "",
      reportNo: item.RPT_NO ?? "",
      reportDate: item.RPT_DT ?? "",
    }));

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=600");
    return res.status(200).json({ success: true, totalCount, products });
  } catch (err) {
    if (err.name === "AbortError") {
      console.error("[search-products] Upstream request timed out");
      return res.status(504).json({ success: false, error: "Upstream API timed out" });
    }
    console.error("[search-products] Unexpected error:", err);
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
};
