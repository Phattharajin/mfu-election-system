export function toPublicPath(u = '') {
    const clean = String(u).split('#')[0];
    try {
        const url = new URL(clean, window.location.origin);
        if (url.pathname.startsWith('/uploads')) return url.pathname + url.search;
        return url.pathname + url.search;
    } catch {
        return clean.startsWith('/') ? clean : `/${clean}`;
    }
}
