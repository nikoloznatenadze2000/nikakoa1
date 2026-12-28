/** Codes for sign-up and for confirming a contact. */
export const CODE_LENGTH = 6;
export const CODE_MINUTES = 15;

export const isEmail = (contact: string) => contact.includes("@");

/** Georgian mobile numbers have nine digits and start with 5. Accepts any usual way of writing one; null for anything else. */
export function georgianMobile(value: string): string | null {
  const match = /^(?:(?:\+|00)?995)?(5\d{8})$/.exec(value.replace(/[\s().-]/g, ""));
  return match ? `+995${match[1]}` : null;
}

/** +995555123456 as people read it: +995 555 12 34 56 */
export const formatPhone = (phone: string) => phone.replace(/^\+995(\d{3})(\d\d)(\d\d)(\d\d)$/, "+995 $1 $2 $3 $4");

export const formatContact = (contact: string) => (isEmail(contact) ? contact : formatPhone(contact));

/** How an account is named to its owner and to administrators. */
export const contacts = (user: { email: string | null; phone: string | null }) => [user.email, user.phone && formatPhone(user.phone)].filter(Boolean).join(" · ");
