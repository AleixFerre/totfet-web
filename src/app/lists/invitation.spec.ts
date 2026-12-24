import { convertToParamMap } from '@angular/router';
import { invitationUrl, parseInvitation } from './invitation';

const parse = (link: string) =>
  parseInvitation(
    convertToParamMap(Object.fromEntries(new URL(link).searchParams))
  );

describe('invitation', () => {
  it('survives the trip through the link', () => {
    const list = { id: 12, name: 'Mel & mató #1 + més' };
    expect(parse(invitationUrl(list, 'secret-1', 'https://example.com'))).toEqual(list);
  });

  it('has no fragment without a password', () => {
    const list = { id: 12, name: 'casa' };
    expect(new URL(invitationUrl(list, undefined, 'https://example.com')).hash).toBe('');
  });

  it('rejects links without a valid list', () => {
    for (const list of ['', '0', '-1', '1.5', '1e3', 'abc', '99999999999']) {
      expect(parse(`https://example.com/join?list=${list}&name=casa`)).toBeNull();
    }
  });

  it('limits the length of the name', () => {
    const link = `https://example.com/join?list=1&name=${'a'.repeat(500)}`;
    expect(parse(link)?.name.length).toBe(50);
  });
});
