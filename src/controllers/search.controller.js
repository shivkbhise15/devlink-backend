const axios = require("axios");
const CacheEntry = require("../models/CacheEntry");
const SearchHistory = require("../models/SearchHistory");

const makeCacheKey = (source, query, page, per_page) => {
  // normalize: lowercase + trim + consistent ordering
  return `${source}::q=${query.trim().toLowerCase()}::p=${page}::pp=${per_page}`;
};

const takeSummary = (results, n = 5) => results.slice(0, n).map(r => ({
  id: r.id,
  title: r.title,
  url: r.url,
  stars: r.stars,
  language: r.language
}));

exports.githubSearch = async (req, res) => {
  try {
    const userId = req.user.id;
    const { query, page = 1, per_page = 20 } = req.body;
    if (!query) return res.status(400).json({ error: "Query is required" });

    const source = "github";
    const cacheKey = makeCacheKey(source, query, page, per_page);

    // 1) Check cache
    const cached = await CacheEntry.findOne({ cacheKey });
    if (cached) {
      // check expiration manually (in case we used variable ttlSeconds)
      const ageSeconds = (Date.now() - new Date(cached.createdAt).getTime()) / 1000;
      if (ageSeconds <= (cached.ttlSeconds || 600)) {
        // cache hit
        const snapshot = cached.responseSnapshot;
        // log history (fire-and-forget)
        await SearchHistory.create({
          userId,
          source,
          query,
          page,
          per_page,
          cacheHit: true,
          resultSummary: takeSummary(snapshot.results || [], 5)
        });
        return res.json({ cacheHit: true, ...snapshot });
      }
      // expired -> fallthrough to refresh
    }

    // 2) Cache miss -> call GitHub
    const q = encodeURIComponent(query);
    const url = `https://api.github.com/search/repositories?q=${q}&page=${page}&per_page=${per_page}`;

    const headers = {};
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `token ${process.env.GITHUB_TOKEN}`;
    }

    const response = await axios.get(url, { headers });

    const results = response.data.items.map(repo => ({
      id: repo.id,
      title: repo.full_name,
      url: repo.html_url,
      stars: repo.stargazers_count,
      description: repo.description,
      language: repo.language,
      source: "github"
    }));

    const payload = {
      total_count: response.data.total_count,
      returned: results.length,
      results
    };

    // 3) Save to cache (trim if you want)
    const cacheDoc = {
      cacheKey,
      source,
      responseSnapshot: payload,
      createdAt: new Date(),
      ttlSeconds: 600 // 10 minutes default; you can adjust based on source
    };

    // Upsert cache entry
    await CacheEntry.findOneAndUpdate(
      { cacheKey },
      cacheDoc,
      { upsert: true, setDefaultsOnInsert: true }
    );

    // 4) Save search history
    await SearchHistory.create({
      userId,
      source,
      query,
      page,
      per_page,
      cacheHit: false,
      resultSummary: takeSummary(results, 5)
    });

    // 5) Return results
    res.json({ cacheHit: false, ...payload });

  } catch (error) {
    console.error("GitHub search error:", error.response?.status, error.message);
    if (error.response?.status === 403) {
      return res.status(503).json({ error: "GitHub rate limit exceeded" });
    }
    res.status(500).json({ error: "GitHub API error" });
  }
};
