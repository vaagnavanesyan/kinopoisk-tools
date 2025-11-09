export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    setTimeout(() => {
      if (message.action === "fetchPage" && message.url) {
        try {
          setTimeout(async () => {
            const response = await fetch(message.url, {
              credentials: "include",
            });
            const html = await response.text();
            sendResponse({ html });
          }, 1000);
          return true;
        } catch (e) {
          console.error("Ошибка fetch страницы", e);
          sendResponse({ html: null });
        }
      }
    }, 0);
    return true;
  });
});
