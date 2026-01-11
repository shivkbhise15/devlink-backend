const express = require("express");
const router = express.Router();


router.get("/", async (req, res) => {
  const { query } = req.query;

  if (!query) {
    return res.status(400).json({ message: "Query is required" });
  }

  try {
    const ghRes = await fetch(
      `https://api.github.com/search/repositories?q=${query}`
    );

    const data = await ghRes.json();

    const repos = (data.items || []).map((repo) => ({
      id: repo.id,
      title: repo.full_name,
      description: repo.description,
      stars: repo.stargazers_count,
      language: repo.language,
      url: repo.html_url,
    }));

    res.json(repos);
  } catch (error) {
    res.status(500).json({ message: "GitHub fetch failed" });
  }
});

module.exports = router;
