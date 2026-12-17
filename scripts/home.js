(async function () {
    const list = document.getElementById("latest-posts");
    if (!list) return;

    try {
        const posts = await Blog.loadPosts();
        if (!posts.length) {
            list.innerHTML = '<li class="empty">No posts yet.</li>';
            return;
        }
        list.innerHTML = posts.slice(0, 3).map(Blog.postItemHTML).join("");
    } catch (e) {
        list.innerHTML = '<li class="empty">Posts could not be loaded right now.</li>';
    }
})();
