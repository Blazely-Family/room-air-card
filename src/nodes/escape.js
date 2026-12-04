/**
 * escape: makes any text safe to drop into the card's HTML.
 * In:  any value
 * Out: string with & < > " ' escaped
 */
export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
