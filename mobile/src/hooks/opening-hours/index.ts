import { useQuery } from '@tanstack/react-query';
import { openingHoursService } from '@/services/opening-hours';
import { queryKeys } from '../query-keys';

export const useOpeningHours = () =>
  useQuery({
    queryKey: queryKeys.openingHours,
    queryFn: openingHoursService.get,
  });
