import { QueryClient, useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';

import { api, type FeedScope } from './index';

export const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });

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
export const useFeed = (scope: FeedScope) =>
  useInfiniteQuery({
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

export const useLikeSong = () =>
  useMutation({ mutationFn: (v: { id: string; liked: boolean }) => api.setSongLiked(v.id, v.liked), onSuccess: refreshAll });
export const useFollow = () =>
  useMutation({ mutationFn: (v: { id: string; following: boolean }) => api.setFollowing(v.id, v.following), onSuccess: refreshAll });
export const useLikePost = () =>
  useMutation({ mutationFn: (v: { id: string; liked: boolean }) => api.setPostLiked(v.id, v.liked), onSuccess: refreshAll });
export const useAddComment = () =>
  useMutation({ mutationFn: (v: { postId: string; text: string }) => api.addComment(v.postId, v.text), onSuccess: refreshAll });
