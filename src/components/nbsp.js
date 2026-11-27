// Czech typesetting: keep numbers with what follows ("7 dní", "20 fotek"),
// keep one-letter words with the next word ("a 3", "v mobilu") and "do 7" together.
export default function nbsp(text) {
  return text
    .replace(/(\d)\s+/g, '$1 ')
    .replace(/(^|\s)([aikosuvzAIKOSUVZ])\s+/g, '$1$2 ')
    .replace(/(^|\s)(do|po|od)\s+(\d)/g, '$1$2 $3');
}
