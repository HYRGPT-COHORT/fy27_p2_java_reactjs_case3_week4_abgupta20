// small validation helpers I reuse across the forms

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// At least 8 chars, one uppercase, one lowercase, one digit, one special char.
export const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

// Allows letters, numbers, spaces and a limited set of punctuation ( . , ! )
export const NO_SPECIAL_CHARS_REGEX = /^[A-Za-z0-9\s.,!()]+$/;

// rough check that a url actually points at an image
export const IMAGE_URL_REGEX = /^https?:\/\/.+\.(png|jpe?g|gif|webp|svg|bmp)(\?.*)?$/i;

export const isValidEmail = (value) => EMAIL_REGEX.test(String(value || '').trim());

export const isValidPassword = (value) => PASSWORD_REGEX.test(String(value || ''));

export const isValidImageUrl = (value) =>
  IMAGE_URL_REGEX.test(String(value || '').trim());

export const hasNoSpecialChars = (value) =>
  NO_SPECIAL_CHARS_REGEX.test(String(value || '').trim());

export const isNotBlank = (value) => String(value || '').trim().length > 0;

// story points have to be prime (odd requirement, but that's the rule)
export const isPrime = (n) => {
  const num = Number(n);
  if (!Number.isInteger(num) || num < 2) return false;
  for (let i = 2; i <= Math.sqrt(num); i += 1) {
    if (num % i === 0) return false;
  }
  return true;
};

// the dashboard search box uses this - matches summary or description, ignoring case
export const regexMatch = (pattern, ...fields) => {
  const term = String(pattern || '').trim();
  if (!term) return true;
  let re;
  try {
    re = new RegExp(term, 'i');
  } catch {
    // if they typed something that isn't valid regex, just do a plain text search
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    re = new RegExp(escaped, 'i');
  }
  return fields.some((f) => re.test(String(f || '')));
};

// turn "a, b, c" into ["a", "b", "c"]
export const parseTags = (value) =>
  String(value || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
