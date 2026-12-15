import { CatalogItem } from '../dto';

export interface CatalogGateway {
  search(query: string, signal?: AbortSignal): Promise<readonly CatalogItem[]>;
}
