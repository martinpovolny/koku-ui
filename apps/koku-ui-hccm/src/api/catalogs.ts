import { axiosInstance } from 'api';

import type { PagedLinks, PagedMetaData } from './api';

export type CatalogSource = 'manual' | 'osac';
export type CatalogObjectType = 'VM' | 'pod' | 'node' | 'PVC' | 'cluster';
export type CatalogMeasurement = 'hour' | 'month';
export type CatalogCostType = 'Infrastructure' | 'Supplementary';
export type CatalogReportResolution = 'daily' | 'monthly';
export type CatalogReportSourceFilter = 'all' | 'events' | 'openshift';

export interface CatalogItemData {
  catalog_uuid: string;
  created_timestamp?: string;
  description?: string;
  external_sku: string;
  metadata?: Record<string, unknown>;
  name: string;
  object_type: CatalogObjectType;
  osac_version?: string;
  published: boolean;
  source: CatalogSource;
  updated_timestamp?: string;
  uuid: string;
}

export interface CatalogData {
  created_timestamp?: string;
  description?: string;
  enabled: boolean;
  external_catalog_id?: string | null;
  item_count?: number;
  name: string;
  source: CatalogSource;
  updated_timestamp?: string;
  uuid: string;
  version: number;
}

export interface CatalogDetailData extends CatalogData {
  items: CatalogItemData[];
}

export interface CatalogListResponse {
  data: CatalogData[];
  links?: PagedLinks;
  meta: PagedMetaData;
}

export interface CatalogPayload {
  description?: string;
  enabled?: boolean;
  name?: string;
}

export interface CatalogItemPayload {
  description?: string;
  external_sku?: string;
  metadata?: Record<string, unknown>;
  name?: string;
  object_type?: CatalogObjectType;
  published?: boolean;
}

export interface AffectedPriceList {
  name: string;
  uuid: string;
}

export interface CatalogAffectedPriceListsResponse {
  affected_price_lists: AffectedPriceList[];
  catalog_uuid: string;
}

export interface CatalogItemAffectedPriceListsResponse {
  affected_price_lists: AffectedPriceList[];
  catalog_item_uuid: string;
}

export interface PriceListCatalogItemRow {
  catalog_item_uuid: string;
  catalog_name: string;
  catalog_source: CatalogSource;
  catalog_uuid: string;
  cost_type: CatalogCostType | null;
  external_sku: string;
  item_name: string;
  measurement: CatalogMeasurement | null;
  object_type: CatalogObjectType;
  rate: string | null;
  rate_uuid: string | null;
  rated: boolean;
}

export interface PriceListCatalogItemsResponse {
  data: PriceListCatalogItemRow[];
  links?: PagedLinks;
  meta: PagedMetaData;
}

export interface MoneyValue {
  units: string;
  value: number;
}

export interface CatalogCostReportEntry {
  billing_mode: string;
  catalog_item_uuid: string | null;
  catalog_name: string;
  catalog_uuid: string | null;
  cost: {
    markup: MoneyValue;
    raw: MoneyValue;
    total: MoneyValue;
  };
  external_sku: string;
  infrastructure: {
    total: MoneyValue;
  };
  name: string;
  object_type: string;
  sources: string[];
  supplementary: {
    total: MoneyValue;
  };
}

export interface CatalogCostReportPeriod {
  date: string;
  values: CatalogCostReportEntry[];
}

export interface CatalogCostReportResponse {
  data: CatalogCostReportPeriod[];
  items: CatalogCostReportEntry[];
  meta: {
    count: number;
    currency: string;
    end_date: string;
    resolution: CatalogReportResolution;
    start_date: string;
    total: {
      cost: {
        markup: MoneyValue;
        raw: MoneyValue;
        total: MoneyValue;
      };
      infrastructure: {
        total: MoneyValue;
      };
      supplementary: {
        total: MoneyValue;
      };
    };
  };
}

export interface CatalogCostReportParams {
  catalog?: string;
  endDate?: string;
  objectType?: string;
  resolution?: CatalogReportResolution;
  source?: CatalogReportSourceFilter;
  startDate?: string;
}

function sendCatalogRequest<T>(method: 'get' | 'post' | 'patch' | 'delete', url: string, data?: unknown) {
  return axiosInstance.request<T>({ data, method, url });
}

export function extractCatalogApiError(err: any, fallback: string): string {
  const data = err?.response?.data;
  if (typeof data === 'string' && data) {
    return data;
  }
  if (data?.error) {
    return String(data.error);
  }
  if (data?.detail) {
    return String(data.detail);
  }
  if (data && typeof data === 'object') {
    const firstKey = Object.keys(data)[0];
    if (firstKey) {
      const val = data[firstKey];
      return `${firstKey}: ${Array.isArray(val) ? val.join(', ') : String(val)}`;
    }
  }
  return err?.message || fallback;
}

export const fetchCatalogs = (query?: string) =>
  sendCatalogRequest<CatalogListResponse>('get', query ? `catalogs/?${query}` : 'catalogs/');

export const fetchCatalogDetail = (uuid: string) => sendCatalogRequest<CatalogDetailData>('get', `catalogs/${uuid}/`);

export const createCatalog = (payload: CatalogPayload) =>
  sendCatalogRequest<CatalogDetailData>('post', 'catalogs/', payload);

export const updateCatalog = (uuid: string, payload: CatalogPayload) =>
  sendCatalogRequest<CatalogDetailData>('patch', `catalogs/${uuid}/`, payload);

export const deleteCatalog = (uuid: string) => sendCatalogRequest<void>('delete', `catalogs/${uuid}/`);

export const fetchCatalogAffectedPriceLists = (uuid: string) =>
  sendCatalogRequest<CatalogAffectedPriceListsResponse>('get', `catalogs/${uuid}/affected-price-lists/`);

export const createCatalogItem = (catalogUuid: string, payload: CatalogItemPayload) =>
  sendCatalogRequest<CatalogItemData>('post', `catalogs/${catalogUuid}/items/`, payload);

export const updateCatalogItem = (catalogUuid: string, itemUuid: string, payload: CatalogItemPayload) =>
  sendCatalogRequest<CatalogItemData>('patch', `catalogs/${catalogUuid}/items/${itemUuid}/`, payload);

export const deleteCatalogItem = (catalogUuid: string, itemUuid: string) =>
  sendCatalogRequest<void>('delete', `catalogs/${catalogUuid}/items/${itemUuid}/`);

export const fetchCatalogItemAffectedPriceLists = (catalogUuid: string, itemUuid: string) =>
  sendCatalogRequest<CatalogItemAffectedPriceListsResponse>(
    'get',
    `catalogs/${catalogUuid}/items/${itemUuid}/affected-price-lists/`
  );

export const fetchPriceListCatalogItems = (priceListUuid: string, limit = 500) =>
  sendCatalogRequest<PriceListCatalogItemsResponse>(
    'get',
    `price-lists/${priceListUuid}/catalog-items/?limit=${limit}`
  );

export function fetchCatalogCostReport(params: CatalogCostReportParams) {
  const search = new URLSearchParams();
  if (params.startDate) {
    search.set('start_date', params.startDate);
  }
  if (params.endDate) {
    search.set('end_date', params.endDate);
  }
  if (params.resolution) {
    search.set('filter[resolution]', params.resolution);
  }
  if (params.source && params.source !== 'all') {
    search.set('filter[source]', params.source);
  }
  if (params.catalog) {
    search.set('filter[catalog]', params.catalog);
  }
  if (params.objectType) {
    search.set('filter[object_type]', params.objectType);
  }
  const qs = search.toString();
  return sendCatalogRequest<CatalogCostReportResponse>('get', `reports/catalog/costs/${qs ? `?${qs}` : ''}`);
}
