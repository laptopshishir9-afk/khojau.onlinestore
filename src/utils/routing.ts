const KNOWN_APP_ROUTES = ['/adminkhojau', '/search'] as const;

function stripIndexHtml(pathname: string): string {
  if (!pathname) return '/';
  if (pathname.endsWith('/index.html')) {
    const trimmed = pathname.slice(0, -'/index.html'.length);
    return trimmed || '/';
  }
  return pathname;
}

function detectBasePath(): string {
  if (typeof window === 'undefined') return '';

  const rawPathname = stripIndexHtml(window.location.pathname || '/');
  const params = new URLSearchParams(window.location.search);
  const ghpRoute = params.get('__ghp');

  // If redirected by public/404.html, current pathname (without trailing slash) is the base directory
  if (ghpRoute) {
    const baseFromGhp = rawPathname.replace(/\/+$/, '');
    return baseFromGhp === '/' ? '' : baseFromGhp;
  }

  // If current pathname matches a root-level known route directly
  for (const route of KNOWN_APP_ROUTES) {
    if (rawPathname === route || rawPathname.startsWith(`${route}/`)) {
      return '';
    }
    const idx = rawPathname.indexOf(route);
    if (idx > 0 && (rawPathname.length === idx + route.length || rawPathname.charAt(idx + route.length) === '/')) {
      return rawPathname.slice(0, idx).replace(/\/+$/, '');
    }
  }

  // If Vite was built with an explicit subpath base (e.g. /KHOJAUNEPAL/)
  const envBase = (import.meta.env.BASE_URL || './').replace(/\/+$/, '');
  if (envBase && envBase !== '.' && envBase !== '/') {
    return envBase.startsWith('/') ? envBase : `/${envBase}`;
  }

  // Otherwise, treat the initial directory path (e.g. /KHOJAUNEPAL) as the repository subpath
  const normalized = rawPathname.replace(/\/+$/, '');
  if (!normalized || normalized === '/') {
    return '';
  }

  // If initial URL is e.g. /KHOJAUNEPAL/ (or /KHOJAUNEPAL), keep it as base prefix
  return normalized;
}

export const BASE_PATH = detectBasePath();

// Restore clean SPA URL if redirected from GitHub Pages 404.html
export function restoreRedirectedRoute(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const ghpRoute = params.get('__ghp');
    if (ghpRoute) {
      const normalizedSub = ghpRoute.startsWith('/') ? ghpRoute : `/${ghpRoute}`;
      const target = `${BASE_PATH}${normalizedSub}` || '/';
      window.history.replaceState({}, '', target);
    }
  } catch {
    // Ignore history replace failures in restricted contexts
  }
}

restoreRedirectedRoute();

export function getAppRoute(pathname: string = typeof window !== 'undefined' ? window.location.pathname : '/'): string {
  let clean = stripIndexHtml(pathname || '/');
  if (BASE_PATH && clean.startsWith(BASE_PATH)) {
    clean = clean.slice(BASE_PATH.length) || '/';
  }
  if (!clean.startsWith('/')) {
    clean = `/${clean}`;
  }
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1);
  }
  return clean;
}

export function getAppSearchQuery(): string {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('q') || '';
  } catch {
    return '';
  }
}

export function getFullAppHref(appPath: string): string {
  const normalized = appPath.startsWith('/') ? appPath : `/${appPath}`;
  if (!BASE_PATH) return normalized;
  if (normalized === '/') return `${BASE_PATH}/`;
  return `${BASE_PATH}${normalized}`;
}

export function navigateToAppPath(appPath: string): { route: string; query: string } {
  const fullHref = getFullAppHref(appPath);
  if (typeof window !== 'undefined') {
    window.history.pushState({}, '', fullHref);
    try {
      const parsed = new URL(fullHref, window.location.origin);
      return {
        route: getAppRoute(parsed.pathname),
        query: parsed.searchParams.get('q') || '',
      };
    } catch {
      return { route: getAppRoute(appPath.split('?')[0]), query: '' };
    }
  }
  return { route: '/', query: '' };
}
