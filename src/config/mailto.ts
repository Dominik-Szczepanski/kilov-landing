import { SITE } from './site';

export const mailto = (subject: string) =>
  `mailto:${SITE.email}?subject=${encodeURIComponent(subject.replaceAll('\u00a0', ' '))}`;
