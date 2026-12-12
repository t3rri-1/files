// Modified tikdl.js
const axios = require("axios");

const meta = {
  name: "TikTok Downloader",
  desc: "Download TikTok videos, slideshows and audio without watermark.",
  method: ['get', 'post'],
  category: "downloader",
  params: [
    { name: 'apikey', desc: 'Your personal API key (auto-filled after GitHub login)', required: true },
    {
      name: 'url',
      desc: 'The TikTok video URL',
      example: 'https://vm.tiktok.com/ZSG6YTRXp/',
      required: true
    }
  ]
};

const API_BASE = "https://aj-ibra.zone.id/api/tiktok";

async function onStart({ req, res }) {
  let url;
  if (req.method === 'POST') {
    ({ url } = req.body);
  } else {
    ({ url } = req.query);
  }

  if (!url) {
    return res.status(400).json({ error: "Missing required parameter: url" });
  }

  try {
    const { data } = await axios.get(API_BASE, {
      params: { url },
      timeout: 30000,
      headers: {
        "accept": "application/json",
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!data || data.success !== true || !data.result) {
      return res.status(502).json({
        error: "Upstream API failed to return a valid result",
        raw: data ?? null,
      });
    }

    const r = data.result;

    const result = {
      title: r.title ?? "",
      cover: r.cover ?? "",
      createdAt: r.create_at ?? "",
      author: {
        name: r.author?.name ?? "Unknown",
        username: r.author?.username ?? "",
        avatar: r.author?.avatar ?? "",
      },
      music: {
        title: r.music_info?.title ?? "",
        author: r.music_info?.author ?? "",
        url: r.musicUrl ?? "",
      },
      stats: {
        play: r.stats?.play ?? "0",
        like: r.stats?.like ?? "0",
        comment: r.stats?.comment ?? "0",
        share: r.stats?.share ?? "0",
      },
      // Download outputs
      downloadLink: r.videoUrl || null,          // video (null for slideshows)
      mp3DownloadLink: r.musicUrl || null,       // audio
      images: Array.isArray(r.images) && r.images.length ? r.images : null, // slideshow
      type: r.videoUrl ? "video" : (r.images?.length ? "slideshow" : "unknown"),
    };

    return res.json({ answer: result });
  } catch (error) {
    const status = error?.response?.status || 500;
    return res.status(status).json({
      error: error.message || "Internal server error",
    });
  }
}

module.exports = { meta, onStart };