import { useEffect, useState } from 'react';

export const MEMBERS_PATH = '/members';
const ROUTE_EVENT = 'members-route-change';

const isMembersPath = () =>
  typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === MEMBERS_PATH;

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
    const target = open ? MEMBERS_PATH : '/';
    if (window.location.pathname !== target) {
      window.history.pushState(null, '', target);
    }
    window.dispatchEvent(new Event(ROUTE_EVENT));
    window.scrollTo({ top: 0 });
  };

  return { isMembersView, setMembersView };
}
