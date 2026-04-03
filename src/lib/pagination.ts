export function getPagination(pageParam?: string, limitParam?: string) {
  const page = Math.max(Number(pageParam || 1), 1);
  const limit = Math.min(Math.max(Number(limitParam || 9), 1), 50);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

export function getPaginationMeta(total: number, page: number, limit: number) {
  const totalPages = Math.max(Math.ceil(total / limit), 1);

  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}
