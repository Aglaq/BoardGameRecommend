function cleanDescription(text = "") {
  return text
    .replace(/&#10;|&#13;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&[a-z]+;/g, " ") // other entities
    .replace(/—description from the publisher/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1500);
}

function buildText(game) {
  const cats = (game.categories ?? []).join(", ");
  return `${game.title}. Categories: ${cats}. ${cleanDescription(game.description)}`;
}

module.exports = { cleanDescription, buildText };
