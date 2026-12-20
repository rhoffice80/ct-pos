import { useEffect, useState } from 'react';

export const MEMBERS_PATH = '/members';
const ROUTE_EVENT = 'members-route-change';

const appBasePath = () => {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? base : `${base}/`;
};

const normalizedAppPath = () => {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const base = appBasePath().replace(/\/+$/, '');
  if (base && base !== '/' && pathname.startsWith(`${base}/`)) {
    return pathname.slice(base.length);
  }
  return pathname === base ? '/' : pathname;
};

const isMembersPath = () =>
  typeof window !== 'undefined' && normalizedAppPath() === MEMBERS_PATH;

/** Tracks whether the members-only page is open, kept in sync with the URL. */
export function useMembersRoute() {
  const [isMembersView, setIsMembersView] = useState(isMembersPath);

  useEffect(() => {
    const sync = () => setIsMembersView(isMembersPath());
    window.addEventListener('popstate', sync);
    window.addEventListener(ROUTE_EVENT, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(ROUTE_EVENT, sync);
    };
  }, []);

  const setMembersView = (open: boolean) => {
    const target = open
      ? `${appBasePath()}members`
      : appBasePath();
    if (window.location.pathname !== target) {
      window.history.pushState(null, '', target);
    }
    window.dispatchEvent(new Event(ROUTE_EVENT));
    window.scrollTo({ top: 0 });
  };

  return { isMembersView, setMembersView };
}
