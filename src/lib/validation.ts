export function validateEmail(email: string): string | null {
  if (!email) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address";
  return null;
}
export function validatePhone(phone: string): string | null {
  if (!phone) return null;
  if (!/^[\d\s+()-]{7,}$/.test(phone)) return "Enter a valid phone number";
  return null;
}
export function validateUrl(url: string): string | null {
  if (!url) return null;
  if (!/^https?:\/\/.+\..+/.test(url) && !/^.+\..+/.test(url)) return "Enter a valid URL";
  return null;
}
export function validateRequired(value: string, label: string): string | null {
  if (!value.trim()) return `${label} is required`;
  return null;
}
export function validateMinLength(value: string, min: number, label: string): string | null {
  if (value && value.trim().length < min) return `${label} must be at least ${min} characters`;
  return null;
}
