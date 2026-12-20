// Gör om text från CMS:ets textredigerare till HTML.
// Stödjer stycken (tom rad emellan), **fetstil**, *kursiv* och punktlistor ("- " eller "* ").
// Samma logik finns i public/admin/preview.js så att förhandsvisningen ser likadan ut.

const escapeHtml = (text: string) =>
  text.replace(/&(?!(?:amp|lt|gt);)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const inline = (text: string) =>
  escapeHtml(text)
    .replace(/\\([\\`*_{}\[\]()#+\-.!])/g, "$1")
    .replace(/\\(&lt;|&gt;)/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.+?)__/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/(^|\W)_(.+?)_(?=\W|$)/g, "$1<em>$2</em>")
    .replace(/\n/g, "<br />");

const isListItem = (line: string) => /^\s*[-*]\s+/.test(line);

// Delar upp ett stycke i textrader och listrader, så att en lista
// direkt under en rad (utan tom rad emellan) också blir en lista
const renderBlock = (block: string) => {
  const runs: { list: boolean; lines: string[] }[] = [];
  for (const line of block.split("\n")) {
    const list = isListItem(line);
    const last = runs[runs.length - 1];
    if (last && last.list === list) last.lines.push(line);
    else runs.push({ list, lines: [line] });
  }
  return runs
    .map(({ list, lines }) =>
      list
        ? `<ul>${lines
            .map((line) => `<li>${inline(line.replace(/^\s*[-*]\s+/, ""))}</li>`)
            .join("")}</ul>`
        : `<p>${inline(lines.join("\n"))}</p>`
    )
    .join("");
};

export const richText = (text = ""): string =>
  text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map(renderBlock)
    .join("")
    // Listpunkter med tom rad emellan blir ändå en och samma lista
    .replace(/<\/ul><ul>/g, "")
    // En rad som slutar med kolon direkt före en lista blir rubrik i listans ruta
    .replace(
      /<p>((?:(?!<\/p>).)*:)<\/p><ul>((?:(?!<\/ul>).)*)<\/ul>/g,
      '<div class="list-box"><p class="list-title">$1</p><ul>$2</ul></div>'
    );
