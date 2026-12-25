// Builds a WhatsApp chat link for a client's phone number.
// Numbers starting with 0 are treated as Belgian (+32).
export function whatsappLink(phone: string | null | undefined, text?: string) {
  let n = (phone ?? '').replace(/[^0-9+]/g, '');
  if (n.startsWith('+')) n = n.slice(1);
  else if (n.startsWith('00')) n = n.slice(2);
  else if (n.startsWith('0')) n = '32' + n.slice(1);
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
