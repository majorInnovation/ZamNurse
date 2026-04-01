import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { NURSING_PROGRAMS } from './nursingPrograms';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getProgramLabel(value: string) {
  for (const category of NURSING_PROGRAMS) {
    for (const program of category.programs) {
      if (program.value === value) {
        return program.label;
      }
    }
  }
  return value; // Return the value itself if not found
}
