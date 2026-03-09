import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Strips common Markdown syntax from a string for cleaner TTS output.
 */
export function stripMarkdown(text: string): string {
  return text
    .replace(/[#*`_~\[\]()]/g, '') // Remove basic markdown characters
    .replace(/\n+/g, ' ') // Replace newlines with spaces
    .trim();
}
