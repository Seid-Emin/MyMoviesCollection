// Single place that builds movie/tv list URLs, e.g. /movie/now_playing/page=2
export const pagePath = (mediaType, filterType, page = 1) => `/${mediaType}/${filterType}/page=${page}`;
