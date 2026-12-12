"use client";

import { useSyncExternalStore } from "react";

// The visitor's current year, so year labels never go stale after New Year.
// Server render (and no-JS) falls back to the build year.
const BUILD_YEAR = new Date().getFullYear();
const noop = () => () => {};

export const useYear = () => useSyncExternalStore(noop, () => new Date().getFullYear(), () => BUILD_YEAR);
