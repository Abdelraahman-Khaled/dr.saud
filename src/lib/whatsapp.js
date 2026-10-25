const phone = '966532059823';

export const phoneDisplay = '053 205 9823';

export function whatsappUrl(message) {
  return message ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}` : `https://wa.me/${phone}`;
}
