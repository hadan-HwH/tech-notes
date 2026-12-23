const keep = (text: string) => text.replaceAll(' · ', '\u00a0· ').replace(/(^| )([가-힣\w]) (?=\S)/g, '$1$2\u00a0');

export function splitTitle(title: string): { head: string; sub: string } {
  const at = title.indexOf(': ');
  return at > 0 ? { head: keep(title.slice(0, at)), sub: keep(title.slice(at + 2)) } : { head: keep(title), sub: '' };
}

export const isLongHead = (head: string) => head.length > 16;
