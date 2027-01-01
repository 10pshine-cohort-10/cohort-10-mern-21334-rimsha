// DOMParser builds an inert document, so nothing in the note content can run.
export const toExcerpt = (html, length = 120) => {
  const spaced = html.replace(/<\/(p|li|pre|h[1-3]|blockquote)>|<br\s*\/?>/g, '$& ');
  const document = new DOMParser().parseFromString(spaced, 'text/html');
  const text = document.body.textContent.replace(/\s+/g, ' ').trim();
  return text.length > length ? `${text.slice(0, length)}…` : text;
};
