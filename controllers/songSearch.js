const api = require("../utils/api");

async function songSearch(query) {
  const res = await api.get(`/search/songs`, {
    params: { query, page: 0, limit: 20 }
  });

  if (!res.data.success) return [];

  return res.data.data.results;
}

module.exports = songSearch;
