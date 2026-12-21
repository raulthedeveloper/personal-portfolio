import type { NextApiRequest, NextApiResponse } from "next";
import { apiBase } from "../../../lib/server";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  res.setHeader("Cache-Control", "no-store");
  if (process.env.NODE_ENV !== "development") return res.status(404).end();
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }
  try {
    const response = await fetch(`${apiBase()}/api/technologies`);
    if (!response.ok)
      return res
        .status(502)
        .json({ message: "The technology catalog is unavailable." });
    return res.status(200).json(await response.json());
  } catch {
    return res
      .status(502)
      .json({
        message: "The portfolio API is unavailable. Start the API and retry.",
      });
  }
}
