import { useSyncExternalStore } from 'react';

// Minimal hash router: URLs look like  index.html#/learn
const getPath = () => window.location.hash.replace(/^#/, '') || '/';

const subscribe = (cb) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

export const useRoute = () => useSyncExternalStore(subscribe, getPath);

export const navigate = (path) => {
  window.location.hash = path;
};
