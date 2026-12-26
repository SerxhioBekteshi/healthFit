import { useQuery } from '@tanstack/react-query';
import { priceListsService } from '@/services/price-lists';
import { queryKeys } from '../query-keys';

export const usePriceList = () =>
  useQuery({
    queryKey: queryKeys.priceList,
    queryFn: priceListsService.get,
  });
