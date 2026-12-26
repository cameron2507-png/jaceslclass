// Settings for the lesson plans, sign-up form and one-to-one pages. Change them here to update the whole site.

export const EMAIL = 'hello@jaceslclass.com';

// The EmailOctopus sign-up form (Grow > Forms > Add to your website shows this ID).
export const SIGNUP_FORM_ID = '58168e3e-0166-11f2-91ee-a5cf7aab0843';
export const SIGNUP_PROVIDER = 'EmailOctopus';

// false: the one-to-one and tutor pages invite people to join a waiting list.
// true: they invite people to book.
export const BOOKING_OPEN = false;

export const mailto = (subject: string, lines: string[] = []) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}` +
  (lines.length ? `&body=${encodeURIComponent(lines.join('\r\n\r\n'))}` : '');
