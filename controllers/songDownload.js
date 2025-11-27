const api = require("../utils/api");

async function fetchSongById(id) {
  const res = await api.get(`/songs/${id}`);
  return res.data.data[0];
}

function getBestAudioUrl(downloadUrlArray) {
  const preferred = ["320kbps", "160kbps", "96kbps", "48kbps"];
  for (let quality of preferred) {
    const item = downloadUrlArray.find(u => u.quality === quality);
    if (item) return item.url;
  }
  return null;
}

module.exports = { fetchSongById, getBestAudioUrl };
