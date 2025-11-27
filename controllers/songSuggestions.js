const api = require("../utils/api");

async function fetchSimilarSongs(id, limit = 10) {
  try {
    const res = await api.get(`/songs/${id}/suggestions`, {
      params: { limit }
    });

    return res.data.data || [];

  } catch (err) {
    console.log("❌ Similar Songs API ERROR:");
    console.log("Status:", err.response?.status);
    console.log("Message:", err.response?.data);
    return [];
  }
}

module.exports = fetchSimilarSongs;
