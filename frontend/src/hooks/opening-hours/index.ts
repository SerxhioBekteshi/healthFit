import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { openingHoursService } from '@/services/opening-hours';

const queryKey = ['opening-hours'] as const;

export const useOpeningHours = () => {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey, queryFn: openingHoursService.get });
  const update = useMutation({
    mutationFn: openingHoursService.update,
    meta: { success: 'Opening hours saved.' },
    onSuccess: (hours) => queryClient.setQueryData(queryKey, hours),
  });
  return { ...query, update };
};
