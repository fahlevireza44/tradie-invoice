import { useEffect, useState } from 'react';
import type { NavItem } from '../components/layout/AppShell';

export type AppRoutePath =
  | '/'
  | '/invoices'
  | '/quotes'
  | '/clients'
  | '/business-profile'
  | '/settings';

export const NAV_ITEMS: readonly NavItem[] = [
  { path: '/', label: 'Dashboard' },
  { path: '/invoices', label: 'Invoices' },
  { path: '/quotes', label: 'Quotes' },
  { path: '/clients', label: 'Clients' },
  { path: '/business-profile', label: 'Business Profile' },
  { path: '/settings', label: 'Settings' },
];

function parseHashPath(hash: string): AppRoutePath {
  const cleaned = hash.replace(/^#/, '') || '/';
  if (
    cleaned === '/invoices' ||
    cleaned === '/quotes' ||
    cleaned === '/clients' ||
    cleaned === '/business-profile' ||
    cleaned === '/settings'
  ) {
    return cleaned;
  }
  return '/';
}

export function useHashRoute(): [AppRoutePath, (path: string) => void] {
  const [path, setPath] = useState<AppRoutePath>(() => parseHashPath(window.location.hash));

  useEffect(() => {
    function handleHashChange() {
      setPath(parseHashPath(window.location.hash));
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  function navigate(nextPath: string) {
    const normalized = parseHashPath(nextPath);
    if (window.location.hash !== `#${normalized}`) {
      window.location.hash = `#${normalized}`;
    }
    setPath(normalized);
  }

  return [path, navigate];
}
