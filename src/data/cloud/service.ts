import type { ServiceItem, CloudId } from '../materials';

/** Compact constructor for a cloud service card. */
export const svc = (
  name: string,
  desc: string,
  use: string,
  eq: Partial<Record<CloudId, string>> = {}
): ServiceItem => ({ name, desc, use, example: '', eq });
