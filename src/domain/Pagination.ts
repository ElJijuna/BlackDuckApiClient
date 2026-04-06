/**
 * A hyperlink entry inside a `_meta` object.
 */
export interface BlackDuckLink {
  /** Relation type (e.g. `'next'`, `'previous'`, `'versions'`) */
  rel: string;
  /** The target URL */
  href: string;
}

/**
 * Metadata object embedded in every Black Duck API response.
 * Contains the canonical URL of the resource and navigational links.
 */
export interface BlackDuckMeta {
  /** Canonical URL of this resource */
  href: string;
  /** HTTP methods allowed on this resource */
  allow?: string[];
  /** Related resource links (pagination, sub-resources, etc.) */
  links?: BlackDuckLink[];
}

/**
 * Common query parameters for paginated Black Duck API endpoints.
 */
export interface BlackDuckPaginationParams {
  /** Zero-based offset of the first item to return. Default: 0 */
  offset?: number;
  /** Maximum number of items to return per page. Default varies by endpoint */
  limit?: number;
}

/**
 * Generic paged response returned by Black Duck list endpoints.
 *
 * @template T - The type of items in the page
 */
export interface BlackDuckPagedResponse<T> {
  /** Total number of items matching the query (across all pages) */
  totalCount: number;
  /** The items in this page */
  items: T[];
  /** Response metadata with the canonical URL and navigation links */
  _meta: BlackDuckMeta;
}
