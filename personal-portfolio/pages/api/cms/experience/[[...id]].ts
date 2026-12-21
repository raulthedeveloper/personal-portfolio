import type { NextApiRequest, NextApiResponse } from "next";
import { apiBase } from "../../../../lib/server";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  res.setHeader("Cache-Control", "no-store");
  if (process.env.NODE_ENV !== "development")
    return res
      .status(404)
      .json({ message: "CMS is available in local development only." });
  const id = Array.isArray(req.query.id) ? req.query.id : [];
  if (id.length > 1 || (id.length === 1 && !/^\d+$/.test(id[0])))
    return res.status(400).json({ message: "Invalid experience ID." });
  const allowed = id.length ? ["PUT", "DELETE"] : ["GET", "POST"];
  if (!allowed.includes(req.method || "")) {
    res.setHeader("Allow", allowed.join(", "));
    return res.status(405).end();
  }

  // Browser writes must originate from this same local CMS, not an external site.
  if (
    req.method !== "GET" &&
    req.headers.origin !== `http://${req.headers.host}` &&
    req.headers.origin !== `https://${req.headers.host}`
  )
    return res
      .status(403)
      .json({ message: "A same-origin request is required." });
  try {
    const response = await fetch(
      `${apiBase()}/api/admin/experience${id.length ? `/${id[0]}` : ""}`,
      {
        method: req.method,
        headers: { "Content-Type": "application/json" },
        ...(req.method === "POST" || req.method === "PUT"
          ? { body: JSON.stringify(req.body) }
          : {}),
      },
    );
    if (response.status === 204) return res.status(204).end();
    const payload = await response.text();
    res.status(response.status).setHeader("Content-Type", "application/json");
    return res.send(
      payload ||
        JSON.stringify({ message: `API returned ${response.status}.` }),
    );
  } catch {
    return res
      .status(502)
      .json({
        message: "The portfolio API is unavailable. Start the API and retry.",
      });
  }
}
