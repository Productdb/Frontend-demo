import { clsx } from 'clsx'

export function cx(...inputs: Array<string | false | undefined | null>) {
  return clsx(inputs)
}
