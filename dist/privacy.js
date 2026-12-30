// Local safeguards against accidental disclosure. Never use pattern matching
// as permission to forward a message, an attachment or a draft to a server.
const invisible = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\p{Cf}]/gu
const clean = value => String(value ?? '').replace(invisible, '').trim()
const secretPatterns = [
  /(?:^|[^\p{L}\d])(?:[\w.-]*?(?:api[_ -]?key|access[_ -]?key|token|secret|password|passwd|passphrase|pwd|session[_ -]?id)|пароль|токен|секретный ключ|ключ (?:api|апи)|код из (?:смс|sms))["']?\s*(?:[:=]\s*|\s+)\S/iu,
  /(?:\b(?:bearer|basic)\s+[\w.+/=-]{5,}|(?:authorization|cookie|x-api-key)\s*:\s*\S)/i,
  /(?:sk-(?:or-v1-|proj-|ant-)?|github_pat_|gh[opusr]_|xox[baprs]-|[sr]k_(?:live|test)_|AIza|AKIA|ASIA)[\w-]{8,}/,
  /\beyJ[\w-]+\.[\w-]+\.[\w-]+|-----BEGIN [A-Z ]*PRIVATE KEY-----/i,
  /:\/\/[^\s/?#]*@|[?&#](?:key|sig|signature|auth|code|jwt|sid|secret)=[^&\s]+/i,
  /[a-f0-9]{32,}/i
]
export function containsSecret(value) {
  const text = clean(value).normalize('NFKC')
  return secretPatterns.some(pattern => pattern.test(text)) ||
    // Long mixed opaque strings may be unlabelled session keys.
    (text.match(/[\w-]{32,}/g) || []).some(word => /[a-z]/i.test(word) && /\d/.test(word))
}

const marker = '[скрыто]'
const email = /[\p{L}\d_.%+'-]+\s*@\s*[\p{L}\d.-]+/gu
const numbers = /\+?\d(?:[\s()./-]{0,5}\d){6,}/g
const privateDetails = /(?:паспорт(?:а)?(?=\s*(?:[:=№]|\d))|снилс|номер полиса|дата рождения|место жительства|домашний адрес|мой адрес|диагноз|история болезни|фио|меня зовут|моя фамилия)(?:\s*[:=–—-]\s*|\s+)\S[^\n]*/giu
const personalPatterns = [privateDetails, email, numbers, /@[\p{L}\d_]{3,}/gu]
export function redactSensitive(value) {
  const text = clean(value)
  // A key can be multiline, or include punctuation. Hide the entire message.
  if (containsSecret(text)) return marker
  const fullName = /\p{Lu}\p{Ll}{1,40}(?:\s+\p{Lu}\p{Ll}{1,40}){2}/gu
  const patterns = [...personalPatterns, fullName, /(?:https?:\/\/|www\.)\S+/gi]
  const masked = patterns.reduce((result, pattern) => result.replace(pattern, marker), text)
  // Also catch fullwidth numbers and addresses without rewriting harmless № signs.
  const normalized = masked.normalize('NFKC')
  return masked!==normalized && patterns.some(pattern=>normalized.search(pattern)!==-1) ? marker : masked
}

export function draftFieldError(field, value) {
  if (containsSecret(value)) return 'Удалите пароль, код доступа или ключ из этого поля.'
  if (!value) return field.optional ? '' : 'Заполните поле.'
  if (clean(value) !== value) return 'Проверьте поле и удалите скрытые символы.'
  if (field.options) return field.options.includes(value) ? '' : 'Выберите вариант из списка.'
  if (field.type === 'email') {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Проверьте адрес электронной почты.'
  }
  if (field.type === 'url') {
    const error = 'Укажите открытый адрес сайта с https:// или http:// без параметров, логина и пароля.'
    try {
      const url = new URL(value)
      const path = decodeURIComponent(url.pathname)
      if (!/^https?:\/\//i.test(value) || !url.hostname.includes('.') || /[?#@\\\s]/.test(value) ||
          url.username || url.password || /[?#@%\\\s]/.test(path) || clean(path)!==path ||
          containsSecret(path) || personalPatterns.some(pattern=>path.search(pattern)!==-1)) return error
    } catch { return error }
  }
  if (field.type === 'number') {
    const area = Number(value)
    return area >= .1 && area <= 100000 && Number.isInteger(area*10)
      ? '' : 'Укажите площадь от 0,1 до 100 000 м² с шагом 0,1 м².'
  }
  const normalized=value.normalize('NFKC')
  if (personalPatterns.some(pattern => normalized.search(pattern) !== -1)) {
    return 'Уберите из этого поля контакты, личные сведения или длинные номера.'
  }
  if (field.type !== 'url' && /(?:https?:\/\/|www\.)\S+/i.test(value)) return 'Для ссылки используйте поле «Сайт».'
  return value.length < 2 ? 'Укажите не менее двух символов.' : ''
}

function csvCell(value) {
  let text = clean(value).replace(/[\r\n\t\u2028\u2029]+/gu, ' ')
  // Spreadsheet apps may normalize fullwidth characters before interpreting
  // a cell as a formula. Quotes alone do not prevent formula execution.
  if (/^\s*[=+@-]/.test(text.normalize('NFKC'))) text = "'" + text
  return '"' + text.replace(/"/g, '""') + '"'
}
export function draftCsv(draft, entries) {
  const fields = [
    ['Сезон', draft.season], ['Статус', 'Черновик'], ...entries,
    ['Согласие', draft.consent.text], ['Дата и время UTC', draft.consent.timestamp],
    // office/app.js imports this field to preserve role, consent and line breaks.
    ['Данные JSON', JSON.stringify(draft).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')]
  ]
  return '\ufeff' + [0, 1].map(i => fields.map(field => csvCell(field[i])).join(';')).join('\r\n') + '\r\n'
}
