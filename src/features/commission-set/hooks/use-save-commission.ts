import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { commissionMutations } from '../api/queries';
import type { MutationInput } from '../api/types';
export function useSaveCommission() {
  const queryClient = useQueryClient(),
    busy = useRef(false),
    mutation = useMutation(commissionMutations.save());
  return {
    ...mutation,
    save: async (input: MutationInput) => {
      if (busy.current) return false;
      busy.current = true;
      try {
        await mutation.mutateAsync(input);
        await Promise.all(
          input.invalidate.map((queryKey) => queryClient.invalidateQueries({ queryKey }))
        );
        toast.success(input.method === 'DELETE' ? 'Deleted successfully' : 'Saved successfully');
        return true;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Unable to save');
        return false;
      } finally {
        busy.current = false;
      }
    }
  };
}
