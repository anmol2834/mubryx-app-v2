import { useQuery } from '@tanstack/react-query';
import { bookingService } from '@/services/bookingService';
import { useAuthStore } from '@/store/authStore';
import type { Booking } from '@/types/booking';

export function useBookingsQuery(tab?: 'upcoming' | 'completed') {
  const user = useAuthStore((s) => s.user);
  const tokens = useAuthStore((s) => s.tokens);
  const authReady = !useAuthStore((s) => s.isLoading);
  const isAuthenticated = !!(user?.id && tokens?.accessToken);

  return useQuery<Booking[]>({
    queryKey: ['bookings', user?.id, tab],
    queryFn: async () => {
      const res = await bookingService.getBookings(tab);
      if (!res.ok || !res.data) {
        throw new Error(res.error || 'Failed to load bookings.');
      }
      return res.data;
    },
    enabled: isAuthenticated && authReady,
    staleTime: 30 * 1000,        // 30 sec cache (responsive & ensures fresh state)
    gcTime: 30 * 60 * 1000,       // 30 min cache
    refetchOnMount: true,         // Re-validate in background when navigating to screen
    refetchOnWindowFocus: true,
  });
}
