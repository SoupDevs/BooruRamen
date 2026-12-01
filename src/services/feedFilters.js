/*
 * BooruRamen - A personalized booru browser
 * Copyright (C) 2025 SoupDevs
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 */

/**
 * feedFilters.js
 * What decides which posts may enter the feed besides the search itself
 * (whitelist, blacklist, media type): the user's override rules and the
 * plugins that are on (with the settings of those that shape the content
 * filters), since a plugin can change what the feed fetches and keeps. When any of it changes, posts queued under the old rules no longer
 * apply and the feed is filled again.
 */

// A plugin that shapes the content filters counts with its settings, so
// changing one of them re-filters the feed like turning the plugin on or off.
const pluginFilterKey = plugin => (Array.isArray(plugin.uses) && plugin.uses.includes('feed:filters') && plugin.settingsState
  ? `${plugin.id}:${plugin.settingsState}`
  : plugin.id);

const sorted = list => (Array.isArray(list) ? [...list].map(String).sort() : []);

/**
 * @param {Object} settings - the settings store (or a plain object shaped like it)
 * @param {Object[]} plugins - plugin records ({ id, enabled, uses, settingsState })
 * @returns {string} equal for equal filters, whatever the order
 */
export function feedFilterSignature(settings = {}, plugins = []) {
  return JSON.stringify({
    alwaysInclude: sorted(settings.tagAlwaysInclude),
    neverInclude: sorted(settings.tagNeverInclude),
    neverIncludeOptions: sorted(settings.overrideNeverInclude),
    plugins: sorted((plugins || []).filter(plugin => plugin && plugin.enabled).map(pluginFilterKey)),
  });
}

/** Mark posts with the filters they were fetched under. */
export function stampFilters(posts, signature) {
  for (const post of posts || []) if (post) post._filters = signature;
  return posts;
}

/**
 * False for a post fetched under other filters. Posts are held in several
 * places before they are shown (the candidate pool, reserve picks, the
 * saved runway), and any of them can outlive a filter change.
 */
export function fetchedUnder(post, signature) {
  return !post || !post._filters || post._filters === signature;
}
