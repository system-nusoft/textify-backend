export class MetaDto {
  totalCount: number
  count: number
  page: number
  limit: number
  totalPages: number
  totalPending?: number
}

export class PaginatedResponseDto {
  items: any
  meta: MetaDto

  constructor(items: any, meta: MetaDto) {
    this.items = items
    this.meta = meta
  }
}
