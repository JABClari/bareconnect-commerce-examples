// Copy this file to `config.js` (git-ignored) and fill in your own values.
// Get them from Bareconnect admin -> Settings -> Connect.
//
// The publishable key is buyer-facing and safe to ship in a browser, but still keep it out of
// source control (config.js is git-ignored) so you can rotate it and manage origins cleanly.
window.BARECONNECT_CONFIG = {
    // Your store reference, looks like: bcs_XXXXXXXXXXXX
    storeRef: "bcs_REPLACE_ME",

    // Your PUBLISHABLE key, looks like: bcpk_live_XXXXXXXXXXXX
    // NEVER put a secret key here — this runs in the browser.
    publishableKey: "bcpk_live_REPLACE_ME"
};
