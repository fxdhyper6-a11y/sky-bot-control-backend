import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const APP_API_KEY = process.env.APP_API_KEY;
const ATLAAS_API_KEY = process.env.ATLAAS_API_KEY;
const ATLAAS_BASE_URL =
  process.env.ATLAAS_BASE_URL || "https://api.atlaas.dev";

app.get("/health", (req, res) => {
  res.json({
    status: "online",
    service: "SKY BOT CONTROL",
    bridge: "Atlaas",
    tradingEnabled: false
  });
});

app.use("/api/bridge", async (req, res, next) => {
  if (!APP_API_KEY || req.headers["x-api-key"] !== APP_API_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (!ATLAAS_API_KEY) {
    return res.status(503).json({ error: "Atlaas API key not configured" });
  }

  next();
});

async function atlaasGet(path) {
  const response = await fetch(`${ATLAAS_BASE_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${ATLAAS_API_KEY}`
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `Atlaas returned ${response.status}`);
  }

  return data;
}

app.get("/api/bridge/status", (req, res) => {
  res.json({
    bridge: "Atlaas",
    configured: true,
    tradingEnabled: false
  });
});

app.get("/api/bridge/instances", async (req, res) => {
  try {
    res.json(await atlaasGet("/api/external/instances"));
  } catch (error) {
    res.status(502).json({ error: error.message });
  }
});

app.get("/api/bridge/account/:accountId", async (req, res) => {
  try {
    const id = encodeURIComponent(req.params.accountId);
    res.json(await atlaasGet(`/api/external/instances/${id}/account`));
  } catch (error) {
    res.status(502).json({ error: error.message });
  }
});

app.get("/api/bridge/positions/:accountId", async (req, res) => {
  try {
    const id = encodeURIComponent(req.params.accountId);
    res.json(await atlaasGet(`/api/external/instances/${id}/positions`));
  } catch (error) {
    res.status(502).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`SKY BOT CONTROL backend running on port ${PORT}`);
});