// Needed so the browser offers "Install app". It does not cache anything,
// so a new deploy always shows the newest version.
self.addEventListener("fetch", () => {});
