// Settings for the lesson plans, sign-up form and one-to-one pages. Change them here to update the whole site.

export const EMAIL = 'hello@jaceslclass.com';

// Web address of the sign-up form from the newsletter provider (e.g. Brevo, https://….sibforms.com/serve/…).
// While this is empty, visitors see an "Email me" button instead of the form.
export const SIGNUP_ACTION: string = import.meta.env.PUBLIC_SIGNUP_ACTION ?? '';
// Name the provider gives its email field (Brevo uses EMAIL).
export const SIGNUP_FIELD = 'EMAIL';
export const SIGNUP_PROVIDER = 'Brevo';

// false: the one-to-one and tutor pages invite people to join a waiting list.
// true: they invite people to book.
export const BOOKING_OPEN = false;

export const mailto = (subject: string, lines: string[] = []) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}` +
  (lines.length ? `&body=${encodeURIComponent(lines.join('\r\n\r\n'))}` : '');
