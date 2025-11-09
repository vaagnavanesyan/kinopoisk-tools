import "./export-bookmarks-button.css";
import { downloadCSV } from "./download-csv";
import { transformToCSV } from "./transform-to-csv";

type Movie = {
  id: string;
  title: string;
  href: string;
  kpRating: string;
  releaseDate: string;
};
export const addExportBookmarksButton = () => {
  const constants = {
    exportBookmarksButtonText: "Выгрузить всё",
    exportBookmarksButtonId: "export-bookmarks-button",
    showFolderButtonId: "show-folder-button",
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addExportButton);
  } else {
    addExportButton();
  }

  function addExportButton() {
    const referenceButton = document.getElementById(
      constants.showFolderButtonId
    );
    if (
      referenceButton &&
      !document.getElementById(constants.exportBookmarksButtonId)
    ) {
      const exportButton = document.createElement("button");
      exportButton.id = constants.exportBookmarksButtonId;
      exportButton.textContent = constants.exportBookmarksButtonText;
      exportButton.onclick = onClickExportBookmarks;

      referenceButton.parentNode?.insertBefore(
        exportButton,
        referenceButton.nextSibling
      );
      exportButton.classList.add("export-bookmarks-button");
    }
  }

  async function onClickExportBookmarks({ target }: MouseEvent) {
    const exportButton = target as HTMLButtonElement;
    exportButton.disabled = true;

    let currentPage = 1;
    let totalPages = 1;
    const lastLinkElement = [
      ...document.querySelectorAll("div.navigator_profile ul.list li a"),
    ].at(-1) as HTMLAnchorElement;

    if (lastLinkElement) {
      const lastLink = lastLinkElement ? lastLinkElement.href : "";
      const lastLinkUrl = new URL(lastLink);
      const lastPage = lastLinkUrl.searchParams.get("page");
      totalPages = lastPage ? parseInt(lastPage) : 1;
    }

    const allMovies: Movie[] = [];
    while (currentPage <= totalPages) {
      exportButton.textContent = `Загрузка страницы ${currentPage} / ${totalPages}...`;
      const url = new URL(document.location.href);
      url.searchParams.set("page", currentPage.toString());
      const response = await new Promise<{ html: string }>((resolve) => {
        browser.runtime.sendMessage(
          {
            action: "fetchPage",
            url: url.toString(),
          },
          (response) => {
            resolve(response);
          }
        );
      });

      if (!response || !response.html) {
        console.error("Ошибка при получении страницы", currentPage);
        exportButton.textContent = constants.exportBookmarksButtonText;
        exportButton.disabled = false;
        return;
      }

      const parser = new DOMParser();
      const doc = parser.parseFromString(response.html, "text/html");
      const pageMovies = parseMoviesFromDocument(doc);

      if (pageMovies.length === 0) {
        break;
      } else {
        allMovies.push(...pageMovies);
        currentPage++;
      }
    }
    const csv = transformToCSV(allMovies);
    downloadCSV(csv);
    exportButton.textContent = constants.exportBookmarksButtonText;
    exportButton.disabled = false;
  }

  function parseMoviesFromDocument(doc: Document) {
    const movieItems = doc.querySelectorAll("li.item[data-id]");
    const movies: Movie[] = [];

    movieItems.forEach((item) => {
      const id = item.getAttribute("data-id");
      if (!id) {
        console.error("Movie item has no id");
        return;
      }

      const infoLink = item.querySelector("div.info a");
      const title = infoLink ? infoLink.textContent.trim() : "";

      const href = infoLink ? (infoLink as HTMLAnchorElement).href : "";

      const kpRatingElement = item.querySelector("div.kpRating span");
      const kpRating = kpRatingElement
        ? kpRatingElement.textContent.trim().split(" ")[0]
        : "";

      const releaseDateElement = item.querySelector("div.viewDate");
      const releaseDate =
        [...(releaseDateElement?.childNodes ?? [])]
          ?.filter((node) => node.nodeType === Node.TEXT_NODE)[0]
          ?.textContent?.trim() ?? "";

      movies.push({
        id,
        title,
        href,
        kpRating,
        releaseDate,
      });
    });

    return movies;
  }
};
