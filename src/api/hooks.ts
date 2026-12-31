import { QueryClient, useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';

import {
  ApiError,
  api,
  type CheckoutRequest,
  type EarningSource,
  type FeedScope,
} from './index';

export const queryClient = new QueryClient({
  defaultOptions: {
    // Trying again helps when the connection drops, not when the server has said no.
    queries: { staleTime: 30_000, retry: (count, error) => !(error instanceof ApiError) && count < 2 },
  },
});

/** Words for a person, from any error. */
export const errorText = (error: unknown) =>
  error instanceof ApiError ? error.message : 'That did not work. Check your connection and try again.';

/** The signed-in person. Null when signed out, undefined while we don't know yet. */
export const useMe = () => useQuery({ queryKey: ['me'], queryFn: () => api.getMe() }).data;

export const useArtists = () => useQuery({ queryKey: ['artists'], queryFn: () => api.listArtists() });
export const useSongs = (artistId?: string) =>
  useQuery({ queryKey: ['songs', artistId], queryFn: () => api.listSongs({ artistId }) });
export const useSearch = (query: string) =>
  useQuery({
    queryKey: ['search', query],
    queryFn: () => api.search(query),
    enabled: query.length > 0,
    placeholderData: (previous) => previous,
  });
export const useArtist = (id: string) => useQuery({ queryKey: ['artist', id], queryFn: () => api.getArtist(id) });
export const useArtistPosts = (id: string) =>
  useQuery({ queryKey: ['artist-posts', id], queryFn: () => api.listArtistPosts(id) });
export const useLikedSongs = () => useQuery({ queryKey: ['liked-songs'], queryFn: () => api.listLikedSongs() });
export const useFollowing = () => useQuery({ queryKey: ['following'], queryFn: () => api.listFollowing() });
export const useSubscriptions = () => useQuery({ queryKey: ['subscriptions'], queryFn: () => api.listSubscriptions() });
export const useTickets = () => useQuery({ queryKey: ['tickets'], queryFn: () => api.listTickets() });
export const usePricing = () => useQuery({ queryKey: ['pricing'], queryFn: () => api.getPricing() }).data;
export const useShows = (artistId?: string) =>
  useQuery({ queryKey: ['shows', artistId], queryFn: () => api.listShows({ artistId }) });
export const useShow = (id: string) => useQuery({ queryKey: ['show', id], queryFn: () => api.getShow(id) });
/** Asking again with the same key returns the same checkout, so a refresh is safe. */
export const useCheckout = (request: CheckoutRequest, key: string) =>
  useQuery({ queryKey: ['checkout', key], queryFn: () => api.createCheckout(request, key), staleTime: Infinity });

export const useMySongs = () =>
  useQuery({
    queryKey: ['my-songs'],
    queryFn: () => api.listMySongs(),
    refetchInterval: ({ state }) => (state.data?.items.some((s) => s.status === 'processing') ? 2000 : false),
  });
export const useMyShows = () => useQuery({ queryKey: ['my-shows'], queryFn: () => api.listMyShows() });
export const useEarningsSummary = () => useQuery({ queryKey: ['earnings'], queryFn: () => api.getEarningsSummary() });
export const useEarnings = (source?: EarningSource) =>
  useInfiniteQuery({
    queryKey: ['earning-entries', source],
    queryFn: ({ pageParam }) => api.listEarnings(source, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
export const useBanks = () => useQuery({ queryKey: ['banks'], queryFn: () => api.listBanks() });
export const usePayoutAccount = () => useQuery({ queryKey: ['payout-account'], queryFn: () => api.getPayoutAccount() });
export const useWithdrawals = () => useQuery({ queryKey: ['withdrawals'], queryFn: () => api.listWithdrawals() });

export const useFeed = (scope: FeedScope, enabled = true) =>
  useInfiniteQuery({
    enabled,
    queryKey: ['feed', scope],
    queryFn: ({ pageParam }) => api.getFeed(scope, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
export const usePost = (id: string) => useQuery({ queryKey: ['post', id], queryFn: () => api.getPost(id) });
export const useComments = (postId: string) =>
  useQuery({ queryKey: ['comments', postId], queryFn: () => api.listComments(postId) });

// The same song or artist shows on several screens, so a change refreshes all of them.
const refreshAll = () => queryClient.invalidateQueries();

/** Any change to the server. Afterwards every screen shows fresh data. */
export const useSend = <V,>(send: (value: V) => Promise<unknown>) => useMutation({ mutationFn: send, onSuccess: refreshAll });

export const useLikeSong = () => useSend((v: { id: string; liked: boolean }) => api.setSongLiked(v.id, v.liked));
export const useFollow = () => useSend((v: { id: string; following: boolean }) => api.setFollowing(v.id, v.following));
export const useLikePost = () => useSend((v: { id: string; liked: boolean }) => api.setPostLiked(v.id, v.liked));
export const useAddComment = () => useSend((v: { postId: string; text: string }) => api.addComment(v.postId, v.text));
