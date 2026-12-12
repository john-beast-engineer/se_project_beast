/* Everything this app keeps on the device is namespaced under this
   prefix: the tour flag, the last tier the user was shown, and any
   notes they typed into a written wellness tool. */
const PREFIX = "beast.";

/* Per browser, not per account: the tour is about learning the screen,
   and someone who has seen it on their phone has still not seen it on
   a laptop where the layout is three columns instead of one. */
export const TOUR_SEEN_KEY = "beast.tourSeen";

/* Wipe all of it. Called when an account is deleted, and only then.

   Logging out deliberately does not do this. The same person logging
   back in on their own laptop should still find their notes.

   Deleting the account is the opposite case. The server records go, and
   if the device keys stayed behind, the next account created on this
   browser would inherit them: it would start out already recorded at
   the deleted user's tier and so never celebrate reaching it, and
   worse, whatever the previous person typed into a reframe or a worry
   window would still be sitting there for someone else to open. */
export function clearLocalAppData() {
  try {
    const keys = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(PREFIX)) keys.push(key);
    }
    /* Collected first, then removed. Removing inside the loop reindexes
       localStorage underneath it and silently skips every other key. */
    keys.forEach((key) => window.localStorage.removeItem(key));
    return keys.length;
  } catch {
    return 0;
  }
}

export { PREFIX as LOCAL_DATA_PREFIX };
