import { IdGenerator } from '../../application/ports/id-generator';

const SPACE_ID_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
const SPACE_ID_LENGTH = 28;

export class CryptoIdGenerator implements IdGenerator {
  nextUuid(): string {
    return crypto.randomUUID();
  }

  nextSpaceId(): string {
    const bytes = new Uint8Array(SPACE_ID_LENGTH);
    crypto.getRandomValues(bytes);
    let result = '';
    for (const byte of bytes) {
      result += SPACE_ID_ALPHABET[byte % SPACE_ID_ALPHABET.length];
    }
    return result;
  }
}
