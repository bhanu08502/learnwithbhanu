import type { ServiceItem } from '../materials';

/** One searchable card on a tool page: what it is, when to use it, and a short example. */
export const item = (name: string, desc: string, use: string, example = ''): ServiceItem => ({ name, desc, use, example });
