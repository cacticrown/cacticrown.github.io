(async function () {
    const app = document.getElementById("app");
    if (!app) return;

    const slug = new URLSearchParams(location.search).get("post");
    const message = (text) => `<p class="empty" style="margin-top:1.25rem">${text}</p>`;
    const back = '<a class="back link" href="blog.html">← All posts</a>';

    try {
        const posts = await Blog.loadPosts();

        if (!slug) {
            app.innerHTML = "<h1>Blog</h1>" + (posts.length
                ? `<ul class="posts" style="margin-top:1.25rem">${posts.map(Blog.postItemHTML).join("")}</ul>`
                : message("No posts yet."));
            return;
        }

        const post = posts.find((p) => p.slug === slug);
        if (!post) {
            app.innerHTML = back + "<h1>Post not found</h1>";
            return;
        }

        const body = post.body.replace(/^\s*#\s+.*(\r?\n|$)/, "");
        
        const html = window.marked
            ? marked.parse(body)
            : `<pre><code>${Blog.escapeHTML(body)}</code></pre>`;
        const date = Blog.formatDate(post.date);

        document.title = `${post.title} · cacticrown`;
        app.innerHTML = `
            ${back}
            <article>
                <h1>${Blog.escapeHTML(post.title)}</h1>
                <p class="post-meta">${date}</p>
                <div class="prose">${html}</div>
            </article>`;
    } catch (e) {
        console.error("[blog]", e);
        app.innerHTML = "<h1>Blog</h1>" + message("Posts could not be loaded right now.");
    }
})();