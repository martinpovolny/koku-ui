import { axiosInstance } from 'api';

import type { Resource } from './resource';
import { ResourceType } from './resource';

export const ResourceTypePaths: Partial<Record<ResourceType, string>> = {
  [ResourceType.catalogItem]: 'resource-types/events-catalog-items/',
  [ResourceType.instanceType]: 'resource-types/events-instance-types/',
  [ResourceType.meter]: 'resource-types/events-meters/',
  [ResourceType.project]: 'resource-types/events-projects/',
  [ResourceType.service]: 'resource-types/events-services/',
  [ResourceType.tenant]: 'resource-types/events-tenants/',
  [ResourceType.user]: 'resource-types/events-users/',
};

export function runResource(resourceType: ResourceType, query: string) {
  const path = ResourceTypePaths[resourceType];
  return axiosInstance.get<Resource>(`${path}?${query}`);
}
