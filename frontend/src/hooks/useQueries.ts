import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Technique, UserProfile, Note } from '../backend';

export function useGetLearningPath() {
    const { actor, isFetching } = useActor();

    return useQuery<Technique[]>({
        queryKey: ['learningPath'],
        queryFn: async () => {
            if (!actor) return [];
            return actor.getLearningPath();
        },
        enabled: !!actor && !isFetching,
    });
}

export function useGetAllTechniques() {
    const { actor, isFetching } = useActor();

    return useQuery<Technique[]>({
        queryKey: ['allTechniques'],
        queryFn: async () => {
            if (!actor) return [];
            return actor.getAllTechniques();
        },
        enabled: !!actor && !isFetching,
        retry: 2,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
        staleTime: 30000, // Consider data fresh for 30 seconds
    });
}

export function useGetTechnique(id: string | null) {
    const { actor, isFetching } = useActor();

    return useQuery<Technique | null>({
        queryKey: ['technique', id],
        queryFn: async () => {
            if (!actor || !id) return null;
            return actor.getTechnique(id);
        },
        enabled: !!actor && !isFetching && !!id,
    });
}

export function usePreloadTechniques() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            if (!actor) throw new Error('Actor not initialized');
            await actor.preloadTechniques();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['allTechniques'] });
            queryClient.invalidateQueries({ queryKey: ['learningPath'] });
        },
        retry: 3,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
    });
}

export function useInsertTechniqueAtPosition() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, position }: { id: string; position: number }) => {
            if (!actor) throw new Error('Actor not initialized');
            const success = await actor.insertTechniqueAtPosition(id, BigInt(position));
            if (!success) throw new Error('Failed to insert technique');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['learningPath'] });
        },
    });
}

export function useDeleteTechnique() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            if (!actor) throw new Error('Actor not initialized');
            const success = await actor.deleteTechnique(id);
            if (!success) throw new Error('Failed to delete technique');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['learningPath'] });
            queryClient.invalidateQueries({ queryKey: ['allTechniques'] });
        },
    });
}

export function useReorderLearningPath() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newOrder: string[]) => {
            if (!actor) throw new Error('Actor not initialized');
            await actor.reorderLearningPath(newOrder);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['learningPath'] });
        },
    });
}

// Note Management Hooks - Updated for dual-perspective notes
export function useGetNote(techniqueId: string | null) {
    const { actor, isFetching } = useActor();

    return useQuery<Note | null>({
        queryKey: ['note', techniqueId],
        queryFn: async () => {
            if (!actor || !techniqueId) return null;
            return actor.getNote(techniqueId);
        },
        enabled: !!actor && !isFetching && !!techniqueId,
    });
}

export function useGetAllNotes() {
    const { actor, isFetching } = useActor();

    return useQuery<[string, Note][]>({
        queryKey: ['allNotes'],
        queryFn: async () => {
            if (!actor) return [];
            return actor.getAllNotes();
        },
        enabled: !!actor && !isFetching,
    });
}

export function useSaveNote() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ techniqueId, me, opponent }: { techniqueId: string; me: string; opponent: string }) => {
            if (!actor) throw new Error('Actor not initialized');
            await actor.saveNote(techniqueId, me, opponent);
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['note', variables.techniqueId] });
            queryClient.invalidateQueries({ queryKey: ['allNotes'] });
        },
    });
}

// User Profile Hooks
export function useGetCallerUserProfile() {
    const { actor, isFetching: actorFetching } = useActor();

    const query = useQuery<UserProfile | null>({
        queryKey: ['currentUserProfile'],
        queryFn: async () => {
            if (!actor) throw new Error('Actor not available');
            return actor.getCallerUserProfile();
        },
        enabled: !!actor && !actorFetching,
        retry: 2,
        retryDelay: 1000,
        staleTime: 60000, // Consider profile data fresh for 1 minute
        gcTime: 300000, // Keep in cache for 5 minutes
    });

    return {
        ...query,
        isLoading: actorFetching || query.isLoading,
        isFetched: !!actor && query.isFetched,
    };
}

export function useSaveCallerUserProfile() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (profile: UserProfile) => {
            if (!actor) throw new Error('Actor not initialized');
            await actor.saveCallerUserProfile(profile);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
        },
    });
}
