(function () {
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const safeUrl = (u) => (/^\s*(javascript|data|vbscript):/i.test(u) ? "#" : u);

    function inline(src) {
        const codes = [];
        src = src.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
        src = esc(src);
        src = src.replace(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, (m, alt, url) => `<img src="${safeUrl(url)}" alt="${alt}" loading="lazy">`);
        src = src.replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, (m, text, url) =>
            `<a href="${safeUrl(url)}"${/^https?:/i.test(url) ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`);
        src = src.replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, (m, a, b) => `<strong>${a || b}</strong>`);
        src = src.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
        src = src.replace(/(^|\W)_([^_\n]+)_(?=\W|$)/g, "$1<em>$2</em>");
        return src.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[i])}</code>`);
    }

    const STOP = /^(```|#{1,6}\s|>\s?|\s*[-*+]\s+|\s*\d+\.\s+)/;

    function render(md) {
        const lines = md.replace(/\r\n?/g, "\n").split("\n");
        const out = [];
        let i = 0;
        while (i < lines.length) {
            const line = lines[i];
            if (!line.trim()) { i++; continue; }

            if (/^```/.test(line)) {
                const buf = [];
                i++;
                while (i < lines.length && !/^```\s*$/.test(lines[i])) buf.push(lines[i++]);
                i++;
                out.push(`<pre><code>${esc(buf.join("\n"))}</code></pre>`);
                continue;
            }
            let m = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
            if (m) { out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); i++; continue; }
            if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { out.push("<hr>"); i++; continue; }
            if (/^>\s?/.test(line)) {
                const buf = [];
                while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
                out.push(`<blockquote>${render(buf.join("\n"))}</blockquote>`);
                continue;
            }
            const ordered = /^\s*\d+\.\s+/.test(line);
            if (ordered || /^\s*[-*+]\s+/.test(line)) {
                const re = ordered ? /^\s*\d+\.\s+(.*)/ : /^\s*[-*+]\s+(.*)/;
                const items = [];
                while (i < lines.length && re.test(lines[i])) items.push(lines[i++].match(re)[1]);
                const tag = ordered ? "ol" : "ul";
                out.push(`<${tag}>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</${tag}>`);
                continue;
            }
            const buf = [lines[i++]];
            while (i < lines.length && lines[i].trim() && !STOP.test(lines[i])) buf.push(lines[i++]);
            out.push(`<p>${inline(buf.join(" "))}</p>`);
        }
        return out.join("\n");
    }

    window.Markdown = { render };
})();