export default defineContentScript({
  matches: ["*://*.kinopoisk.ru/*"],
  main() {
    addExportBookmarksButton();
  },
});
