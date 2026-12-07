require("dotenv").config();
const express = require("express");
const Parser = require("rss-parser");

const app = express();
const parser = new Parser();

const PORT = 3000;

// Cybersecurity news sources
const feeds = [
    {
        name: "CISA",
        url: "https://www.cisa.gov/cybersecurity-advisories/alerts.xml"
    },
    {
        name: "The Hacker News",
        url: "https://feeds.feedburner.com/TheHackersNews"
    },
    {
        name: "BleepingComputer",
        url: "https://www.bleepingcomputer.com/feed/"
    }
];

// Serve website files
app.use(express.static(__dirname));
// Accept JSON requests
app.use(express.json());

// Check a URL using URLhaus
app.post("/api/check-url", async (req, res) => {
    console.log("URLhaus route was called");
    try {
        const { url } = req.body;

        if (typeof url !== "string" || !url.trim()) {
            return res.status(400).json({
                message: "Please enter a URL."
            });
        }

        let parsedUrl;

        try {
            parsedUrl = new URL(url.trim());
        } catch {
            return res.status(400).json({
                message: "Please enter a valid URL."
            });
        }

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            return res.status(400).json({
                message: "Only HTTP and HTTPS URLs are supported."
            });
        }

        const authKey = process.env.URLHAUS_AUTH_KEY;

        if (!authKey) {
            return res.status(500).json({
                message: "URLhaus authentication is not configured."
            });
        }

        const formData = new URLSearchParams();
        formData.append("url", parsedUrl.href);

        const response = await fetch(
            "https://urlhaus-api.abuse.ch/v1/url/",
            {
                method: "POST",
                headers: {
                    "Auth-Key": authKey,
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: formData
            }
        );

        if (!response.ok) {
            throw new Error("URLhaus API request failed");
        }

        const result = await response.json();
        console.log("URLhaus response:", result);

        res.json({
            status: result.query_status,
            url: parsedUrl.href,
            threat: result.threat || null,
            urlStatus: result.url_status || null
        });

    } catch (error) {
        console.error("URL check error:", error);

        res.status(500).json({
            message: "Unable to check this URL right now."
        });
    }
});

// Get cybersecurity news
app.get("/api/news", async (req, res) => {

    try {
        const results = await Promise.allSettled(
            feeds.map(async (feed) => {

                const data = await parser.parseURL(feed.url);

                return data.items.slice(0, 10).map(article => ({
                    title: article.title || "Untitled",
                    link: article.link || "",
                    description: article.contentSnippet || "",
                    date: article.isoDate || article.pubDate || "",
                    source: feed.name
                }));

            })
        );

        const news = results
            .filter(result => result.status === "fulfilled")
            .flatMap(result => result.value);

        res.json(news);

    } catch (error) {
        console.error("News error:", error);
        res.status(500).json({
            message: "Unable to fetch news"
        });
    }

});

// Start server
app.listen(PORT, () => {
    console.log(`CyberSafe running at http://localhost:${PORT}`);
});

