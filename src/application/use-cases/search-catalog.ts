import { CatalogItem } from '../dto';
import { CatalogGateway } from '../ports/catalog-gateway';

export class SearchCatalog {
  constructor(private readonly gateway: CatalogGateway) {}

  async execute(query: string, signal?: AbortSignal): Promise<readonly CatalogItem[]> {
    const trimmed = query.trim();
    if (trimmed.length === 0) {
      return [];
    }
    return this.gateway.search(trimmed, signal);
  }
}
