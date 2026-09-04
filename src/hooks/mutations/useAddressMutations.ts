import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addressService } from '@/services/addressService';
import { useAuthStore } from '@/store/authStore';
import { CreateAddressPayload, SavedAddress, UpdateAddressPayload } from '@/types/address';

export function useAddressMutations() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const tokens = useAuthStore((s) => s.tokens);
  const isAuthenticated = !!(user?.id && tokens?.accessToken);

  const queryKey = isAuthenticated ? ['customer', 'addresses', user.id] : ['customer', 'addresses', 'guest'];

  // CREATE ADDRESS (Optimistic with Automatic Rollback)
  const createAddressMutation = useMutation({
    mutationFn: async (payload: CreateAddressPayload) => {
      if (!isAuthenticated) {
        const newAddr: SavedAddress = {
          id: `addr_${Date.now()}`,
          label: payload.label || 'Home',
          completeAddress: payload.completeAddress,
          landmark: payload.landmark,
          city: payload.city,
          state: payload.state,
          postalCode: payload.postalCode,
          isDefault: payload.isDefault ?? false,
        };
        return newAddr;
      }
      const res = await addressService.createAddress(payload);
      if (!res.ok || !res.data) throw res;
      return res.data;
    },
    onMutate: async (payload: CreateAddressPayload) => {
      await queryClient.cancelQueries({ queryKey });
      const previousAddresses = queryClient.getQueryData<SavedAddress[]>(queryKey) || [];

      const optimisticAddr: SavedAddress = {
        id: `optimistic_${Date.now()}`,
        label: payload.label || 'Home',
        completeAddress: payload.completeAddress,
        landmark: payload.landmark,
        city: payload.city,
        state: payload.state,
        postalCode: payload.postalCode,
        latitude: payload.latitude,
        longitude: payload.longitude,
        isDefault: payload.isDefault ?? (previousAddresses.length === 0),
      };

      const filtered = previousAddresses.filter(
        (a) => a.label.toLowerCase() !== optimisticAddr.label.toLowerCase(),
      );
      const updated = optimisticAddr.isDefault
        ? filtered.map((a) => ({ ...a, isDefault: false }))
        : filtered;

      queryClient.setQueryData<SavedAddress[]>(queryKey, [...updated, optimisticAddr]);
      return { previousAddresses };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousAddresses) {
        queryClient.setQueryData(queryKey, context.previousAddresses);
      }
    },
    onSuccess: (newAddr) => {
      queryClient.setQueryData<SavedAddress[]>(queryKey, (old = []) => {
        // Replace optimistic entry with real server record
        const cleanOld = old.filter(
          (a) => !a.id.startsWith('optimistic_') && a.label.toLowerCase() !== newAddr.label.toLowerCase(),
        );
        const updated = newAddr.isDefault
          ? cleanOld.map((a) => ({ ...a, isDefault: false }))
          : cleanOld;
        return [...updated, newAddr];
      });
      queryClient.invalidateQueries({ queryKey });
    },
  });

  // UPDATE ADDRESS (Optimistic with Automatic Rollback)
  const updateAddressMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateAddressPayload }) => {
      if (!isAuthenticated) {
        const oldList = queryClient.getQueryData<SavedAddress[]>(queryKey) || [];
        const existing = oldList.find((a) => a.id === id);
        if (!existing) throw new Error('Address not found');
        return {
          ...existing,
          ...payload,
          label: payload.label || existing.label,
          completeAddress: payload.completeAddress || existing.completeAddress,
          isDefault: payload.isDefault ?? existing.isDefault,
        } as SavedAddress;
      }
      const res = await addressService.updateAddress(id, payload);
      if (!res.ok || !res.data) throw res;
      return res.data;
    },
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey });
      const previousAddresses = queryClient.getQueryData<SavedAddress[]>(queryKey) || [];

      queryClient.setQueryData<SavedAddress[]>(queryKey, (old = []) => {
        return old.map((addr) => {
          if (addr.id !== id) {
            return payload.isDefault ? { ...addr, isDefault: false } : addr;
          }
          return {
            ...addr,
            ...payload,
            label: payload.label ?? addr.label,
            completeAddress: payload.completeAddress ?? addr.completeAddress,
            isDefault: payload.isDefault ?? addr.isDefault,
          };
        });
      });

      return { previousAddresses };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousAddresses) {
        queryClient.setQueryData(queryKey, context.previousAddresses);
      }
    },
    onSuccess: (updatedAddr) => {
      queryClient.setQueryData<SavedAddress[]>(queryKey, (old = []) => {
        return old.map((addr) => {
          if (addr.id === updatedAddr.id) return updatedAddr;
          if (updatedAddr.isDefault) return { ...addr, isDefault: false };
          return addr;
        });
      });
      queryClient.invalidateQueries({ queryKey });
    },
  });

  // DELETE ADDRESS (Optimistic with Automatic Rollback)
  const deleteAddressMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!isAuthenticated) return { id, success: true };
      const res = await addressService.deleteAddress(id);
      if (!res.ok) throw res;
      return { id, success: true };
    },
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey });
      const previousAddresses = queryClient.getQueryData<SavedAddress[]>(queryKey) || [];

      queryClient.setQueryData<SavedAddress[]>(queryKey, (old = []) => {
        return old.filter((a) => a.id !== id);
      });

      return { previousAddresses };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousAddresses) {
        queryClient.setQueryData(queryKey, context.previousAddresses);
      }
    },
    onSuccess: ({ id }) => {
      queryClient.setQueryData<SavedAddress[]>(queryKey, (old = []) => {
        return old.filter((a) => a.id !== id);
      });
      queryClient.invalidateQueries({ queryKey });
    },
  });

  // SET DEFAULT ADDRESS (Optimistic with Automatic Rollback)
  const setDefaultAddressMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!isAuthenticated) return id;
      const res = await addressService.setDefaultAddress(id);
      if (!res.ok) throw res;
      return id;
    },
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey });
      const previousAddresses = queryClient.getQueryData<SavedAddress[]>(queryKey) || [];

      queryClient.setQueryData<SavedAddress[]>(queryKey, (old = []) => {
        return old.map((a) => ({
          ...a,
          isDefault: a.id === id,
        }));
      });

      return { previousAddresses };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousAddresses) {
        queryClient.setQueryData(queryKey, context.previousAddresses);
      }
    },
    onSuccess: (defaultId) => {
      queryClient.setQueryData<SavedAddress[]>(queryKey, (old = []) => {
        return old.map((a) => ({
          ...a,
          isDefault: a.id === defaultId,
        }));
      });
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    createAddress: createAddressMutation,
    updateAddress: updateAddressMutation,
    deleteAddress: deleteAddressMutation,
    setDefaultAddress: setDefaultAddressMutation,
  };
}
