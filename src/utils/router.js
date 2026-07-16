import { createContext, createElement, useContext, useEffect, useState } from 'react';

// Tiny history-API router, in the same spirit as utils/i18n.js: this app
// only ever needs 3 routes (home, /privacy, /disclaimer), so a full router
// dependency isn't worth the bundle weight - a Context + pushState/popstate
// pair covers it.

const RouterContext = createContext(null);

function normalizePath(pathname) {
  if (!pathname) return '/';
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export function RouterProvider({ children }) {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const handlePopState = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (to) => {
    const target = normalizePath(to);
    if (target !== window.location.pathname) {
      window.history.pushState({}, '', target);
    }
    setPath(target);
  };

  return createElement(RouterContext.Provider, { value: { path, navigate } }, children);
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used within a RouterProvider');
  return ctx;
}

// Internal-navigation <a>: intercepts plain left-clicks to route via
// pushState, but still renders a real href (so ctrl/cmd-click, middle-click,
// and "open in new tab" keep working like a normal link).
export function Link({ to, onClick, children, ...rest }) {
  const { navigate } = useRouter();

  const handleClick = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (rest.target === '_blank') return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  };

  return createElement('a', { href: to, onClick: handleClick, ...rest }, children);
}
