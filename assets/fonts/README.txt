Шрифты
=======

Сайт использует системный стек шрифтов (см. переменную --font в css/styles.css):
"Inter", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif.
Файлы шрифтов не требуются и в папку не поставляются.

Если нужно подключить собственный шрифт:
1) положите файлы .woff2 в эту папку (например, inter-cyrillic.woff2, inter-latin.woff2);
2) добавьте в начало css/styles.css блок @font-face:

@font-face {
  font-family: "Inter";
  src: url("../assets/fonts/inter-cyrillic.woff2") format("woff2");
  font-weight: 400 800;
  font-display: swap;
}
