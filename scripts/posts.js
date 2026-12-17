(function () {
    const REPO = { owner: "cacticrown", repo: "cacticrown.github.io", dir: "blogs" };
    const CACHE_KEY = "cacticrown-posts-v1";
    const CACHE_MS = 2 * 60 * 1000;

    function escapeHTML(str) {
        return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }

    function parseFrontMatter(text) {
        const match = text.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
        const meta = {};
        let body = text;
        if (match) {
            body = match[2];
            match[1].split(/\r?\n/).forEach((line) => {
                const i = line.indexOf(":");
                if (i > 0) {
                    const key = line.slice(0, i).trim().toLowerCase();
                    meta[key] = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
                }
            });
        }
        return { meta, body };
    }

    function formatDate(value) {
        const d = new Date(value);
        if (!value || isNaN(d)) return "";
        return d.toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" });
    }

    async function fetchJSON(url) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(url + " " + res.status);
        return res.json();
    }

    async function listFiles() {
        const local = ["localhost", "127.0.0.1", ""].includes(location.hostname);
        const fromApi = async () => {
            const url = `https://api.github.com/repos/${REPO.owner}/${REPO.repo}/contents/${REPO.dir}`;
            const items = await fetchJSON(url);
            return items.filter((f) => f.type === "file" && f.name.toLowerCase().endsWith(".md")).map((f) => f.name);
        };
        const fromIndex = () => fetchJSON(`${REPO.dir}/index.json`);

        const order = local ? [fromIndex, fromApi] : [fromApi, fromIndex];
        for (const source of order) {
            try { return await source(); } catch (e) { console.warn("[blog] could not list posts:", e.message); }
        }
        if (location.protocol === "file:") {
            console.warn("[blog] This page was opened as a file. Browsers block loading other files that way. Run a local server, e.g. `python -m http.server`, and open http://localhost:8000");
        }
        return [];
    }

    async function loadPosts() {
        try {
            const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY));
            if (cached && cached.posts && cached.posts.length && Date.now() - cached.at < CACHE_MS) return cached.posts;
        } catch (e) { /* ignore */ }

        const files = await listFiles();
        const posts = (await Promise.all(files.map(async (name) => {
            try {
                const res = await fetch(`${REPO.dir}/${encodeURIComponent(name)}`);
                if (!res.ok) { console.warn("[blog] could not load", name, res.status); return null; }
                const { meta, body } = parseFrontMatter(await res.text());
                const slug = name.replace(/\.md$/i, "");
                const heading = body.match(/^#\s+(.+)$/m);
                return {
                    slug,
                    title: meta.title || (heading ? heading[1] : slug),
                    description: meta.description || "",
                    date: meta.date || "",
                    body,
                };
            } catch (e) { return null; }
        }))).filter(Boolean);

        posts.sort((a, b) => (new Date(b.date) || 0) - (new Date(a.date) || 0));

        if (posts.length) {
            try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), posts })); } catch (e) { /* ignore */ }
        }
        return posts;
    }

    function postItemHTML(post) {
        const date = formatDate(post.date);
        return `
            <li>
                <a class="post" href="blog.html?post=${encodeURIComponent(post.slug)}">
                    <div class="post-head">
                        <span class="post-title">${escapeHTML(post.title)}</span>
                        ${date ? `<time class="post-date" datetime="${escapeHTML(post.date)}">${date}</time>` : ""}
                    </div>
                    ${post.description ? `<p class="post-desc">${escapeHTML(post.description)}</p>` : ""}
                </a>
            </li>`;
    }

    window.Blog = { loadPosts, postItemHTML, formatDate, escapeHTML };
})();