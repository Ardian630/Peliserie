export interface IdGenerator {
  nextUuid(): string;
  nextSpaceId(): string;
}
