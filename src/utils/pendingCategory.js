import { useSyncExternalStore } from 'react';
import { Linking } from 'react-native';
import { parseCategoryLink } from './categoryLink';

// A scanned category waits here until the player reaches the Category screen, so it survives sign-in.
let pending = null;
const listeners = new Set();

const set = (id) => {
  pending = id;
  listeners.forEach((listener) => listener());
};

const receive = (url) => {
  const id = parseCategoryLink(url);
  if (id) set(id);
};

Linking.getInitialURL().then(receive).catch(() => {});
Linking.addEventListener('url', ({ url }) => receive(url));

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const usePendingCategory = () => useSyncExternalStore(subscribe, () => pending);
export const clearPendingCategory = () => set(null);
