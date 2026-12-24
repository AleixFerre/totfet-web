import { convertToParamMap } from '@angular/router';
import { invitationUrl, parseInvitation } from './invitation';

const code = '0b7c1c3e-5a52-4c0e-9a35-3f0f6d1f2a11';

const parse = (link: string) => {
  const { searchParams, hash } = new URL(link);
  return parseInvitation(
    convertToParamMap(Object.fromEntries(searchParams)),
    hash.slice(1)
  );
};

describe('invitation', () => {
  it('survives the trip through the link', () => {
    const list = { id: 12, name: 'Mel & mató #1 + més' };
    expect(parse(invitationUrl(list, code, 'https://example.com'))).toEqual({
      ...list,
      code,
    });
  });

  it('rejects links without a valid list', () => {
    for (const list of ['', '0', '-1', '1.5', '1e3', 'abc', '99999999999']) {
      expect(parse(`https://example.com/join?list=${list}&name=casa#${code}`)).toBeNull();
    }
  });

  it('rejects links without a valid code', () => {
    for (const bad of ['', 'secret-1', `${code}0`]) {
      expect(parse(`https://example.com/join?list=1&name=casa#${bad}`)).toBeNull();
    }
  });

  it('limits the length of the name', () => {
    const link = `https://example.com/join?list=1&name=${'a'.repeat(500)}#${code}`;
    expect(parse(link)?.name.length).toBe(50);
  });
});
