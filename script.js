
// ======================================
// 1. LIVE CYBERSECURITY NEWS
// ======================================

const newsContainer = document.getElementById("newsContainer");
const newsSearch = document.getElementById("newsSearch");

let allNews = [];

async function loadCyberNews() {

    if (!newsContainer) return;

    newsContainer.textContent = "Loading cybersecurity news...";

    try {
        const response = await fetch("/api/news");

        if (!response.ok) {
            throw new Error("Unable to fetch news.");
        }

        allNews = await response.json();

        displayNews(allNews);

    } catch (error) {
        console.error("News error:", error);
        newsContainer.textContent = "Unable to load cyber news. Please try again.";
    }
}

function displayNews(articles) {

    if (!newsContainer) return;

    newsContainer.innerHTML = "";

    if (articles.length === 0) {
        newsContainer.textContent = "No matching news articles found.";
        return;
    }

    articles.forEach(article => {

        const card = document.createElement("div");
        card.className = "news-card";

        const title = document.createElement("h3");
        title.textContent = article.title;

        const source = document.createElement("p");
        source.textContent = "Source: " + article.source;

        const description = document.createElement("p");
        description.textContent = article.description || "No description available.";

        card.appendChild(title);
        card.appendChild(source);
        card.appendChild(description);

        if (article.date) {
            const date = document.createElement("p");
            date.textContent = "Date: " + article.date;
            card.appendChild(date);
        }

        if (article.link) {
            const link = document.createElement("a");
            link.href = article.link;
            link.textContent = "Read Full Article";
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            card.appendChild(link);
        }

        newsContainer.appendChild(card);
    });
}

// News search
if (newsSearch) {
    newsSearch.addEventListener("input", () => {

        const searchText = newsSearch.value.toLowerCase();

        const filteredNews = allNews.filter(article =>
            (article.title || "").toLowerCase().includes(searchText) ||
            (article.description || "").toLowerCase().includes(searchText) ||
            (article.source || "").toLowerCase().includes(searchText)
        );

        displayNews(filteredNews);
    });
}

loadCyberNews();


// ======================================
// 2. URL SAFETY CHECKER - URLHAUS
// ======================================

const checkUrlBtn = document.getElementById("checkUrlBtn");
const urlInput = document.getElementById("urlInput");
const urlResult = document.getElementById("urlResult");

if (checkUrlBtn && urlInput && urlResult) {

    checkUrlBtn.addEventListener("click", async () => {

        const url = urlInput.value.trim();

        if (!url) {
            urlResult.textContent = "Please enter a website URL.";
            return;
        }

        urlResult.textContent = "Checking URL against URLhaus...";

        try {
            const response = await fetch("/api/check-url", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ url })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "URL check failed.");
            }

            if (result.status === "ok") {

                urlResult.textContent =
                    "Known threat detected! Threat: " +
                    (result.threat || "Unknown") +
                    " | Status: " +
                    (result.urlStatus || "Unknown");

            } else if (result.status === "no_results") {

                urlResult.textContent =
                    "No known threat found in URLhaus. This does not guarantee the website is safe.";

            } else {

                urlResult.textContent =
                    "URLhaus returned: " + result.status;
            }

        } catch (error) {
            console.error("URL check error:", error);
            urlResult.textContent = error.message;
        }
    });
}


// ======================================
// 3. PASSWORD SECURITY CHECKER
// ======================================

const passwordInput = document.getElementById("passwordInput");
const checkPasswordBtn = document.getElementById("checkPasswordBtn");
const passwordResult = document.getElementById("passwordResult");

if (passwordInput && checkPasswordBtn && passwordResult) {

    checkPasswordBtn.addEventListener("click", () => {

        const password = passwordInput.value;

        if (!password) {
            passwordResult.textContent = "Please enter a sample password.";
            return;
        }

        let score = 0;
        const suggestions = [];

        if (password.length >= 12) {
            score++;
        } else {
            suggestions.push("Use at least 12 characters.");
        }

        if (/[A-Z]/.test(password)) {
            score++;
        } else {
            suggestions.push("Add an uppercase letter.");
        }

        if (/[a-z]/.test(password)) {
            score++;
        } else {
            suggestions.push("Add a lowercase letter.");
        }

        if (/[0-9]/.test(password)) {
            score++;
        } else {
            suggestions.push("Add a number.");
        }

        if (/[^A-Za-z0-9]/.test(password)) {
            score++;
        } else {
            suggestions.push("Add a special character.");
        }

        let strength = "";

        if (score <= 2) {
            strength = "Needs improvement";
        } else if (score <= 4) {
            strength = "Moderate";
        } else {
            strength = "Good";
        }

        passwordResult.textContent =
            "Strength: " + strength +
            (suggestions.length
                ? " | Suggestions: " + suggestions.join(" ")
                : " | All basic checks passed!");

    });
}

// ======================================
// 4. SECURITY AWARENESS TIPS
// ======================================

const securityTip = document.getElementById("securityTip");
const nextTipBtn = document.getElementById("nextTipBtn");

const securityTips = [
    "Never share your passwords or OTPs with anyone.",
    "Enable multi-factor authentication on your important accounts.",
    "Avoid clicking suspicious links in emails and messages.",
    "Keep your operating system and applications updated.",
    "Download software only from trusted sources.",
    "Use unique passwords for different accounts.",
    "Avoid sharing sensitive information on public Wi-Fi.",
    "Check website addresses before entering personal information.",
    "Be careful with unexpected email attachments.",
    "Back up important files regularly."
];

let currentTip = 0;

if (securityTip && nextTipBtn) {

    nextTipBtn.addEventListener("click", () => {

        currentTip = (currentTip + 1) % securityTips.length;

        securityTip.textContent = securityTips[currentTip];

    });

}
