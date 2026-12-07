"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// False while React hydrates the server's HTML, true right after; a component mounted later on
// the client gets true at once. The navigation hydrates first and starts its queries, so by the
// time a page below it hydrates the answer can already be cached: reading it then would draw
// something the server never sent
export const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);
