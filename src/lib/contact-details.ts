// Keep in step with ndotoniBackend packages/lambda/src/utils/contact-details.ts, which cleans listings on save.
// No lookbehind or `u` flag: this also runs in older phone browsers, where they are syntax errors.
const PHONE = '(?:(?:\\+?255|0)[ -]?[67]\\d(?:[ -]?\\d){7}(?!\\d)|\\+\\d(?:[ ()-]?\\d){8,14}(?!\\d)|(?:https?:\\/\\/)?wa\\.me\\/\\S+)';
const NUMBERS = `(^|[^\\d+])(${PHONE}(?:\\s*(?:\\/|,|&|\\bor\\b|\\bau\\b|\\bna\\b)?\\s*${PHONE})*)`;
/** "For bookings call:", "Kwa booking piga simu" and similar words that only introduce a number. */
const LEAD_IN = /(?:\b(?:for|kwa)\s+)?\b(?:bookings?|reservations?|book|calls?|whatsapp|contact|phone|piga|simu|wasiliana|mawasiliano)\b[^.!?\n]{0,45}$/i;
const TRAILING_MARKS = /(?:[\s:☎\uFE0F]|📞|📱)+$/;
/** Punctuation left over between or after removed numbers, as in "07… / 06…, or". */
const LEFTOVER = /^[ \t]*[.,\/&][.,\/& \t]*/;

/** Removes phone numbers and WhatsApp links from public listing text, with the words that introduce them. */
export function removeContactNumbers(text: string): string {
  const numbers = new RegExp(NUMBERS, 'gi');
  let result = '';
  let last = 0;
  const between = (from: number, to?: number) => {
    const part = text.slice(from, to);
    return from ? part.replace(LEFTOVER, ' ') : part;
  };
  let match = numbers.exec(text);
  while (match) {
    result += between(last, match.index + match[1].length).replace(TRAILING_MARKS, '').replace(LEAD_IN, '').replace(TRAILING_MARKS, '');
    last = match.index + match[0].length;
    match = numbers.exec(text);
  }
  if (!last) return text;
  return (result + between(last)).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
