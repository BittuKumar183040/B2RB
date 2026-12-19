export const papers = {
  a4: ["210mm", "297mm", 794],
  letter: ["8.5in", "11in", 816],
  legal: ["8.5in", "14in", 816],
};

export function layout(template, style = {}) {
  const executive = template === "executive";
  const folio = template === "folio";
  return {
    font: executive ? "Lato" : "Ibarra Real Nova Variable",
    paper: executive ? "letter" : "a4",
    size: executive ? 9.7 : 10.5,
    spacing: executive ? 12 / 9.7 : folio ? 15.2 / 10.5 : 20 / 14,
    ...Object.fromEntries(Object.entries(style).filter(([, v]) => v !== undefined)),
  };
}

export function replaceAt(value, [key, ...rest], next) {
  if (key === undefined) return next;
  const copy = Array.isArray(value) ? [...value] : { ...value };
  copy[key] = replaceAt(value[key], rest, next);
  return copy;
}

export function safeUrl(value) {
  return /^(https?:\/\/|mailto:|tel:)/i.test(value) ? value : undefined;
}
