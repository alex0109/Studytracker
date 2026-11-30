"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { createShareCard, getShareCards, previewShareCard, revokeShareCard } from "../api";
import { shareCardKeys } from "../lib/share-card-query-keys";
import type { IShareCardCreate } from "../model";

export const useShareCards = (enabled = true) => {
  const { token, user } = useSession();
  const cards = useQuery({ queryKey: shareCardKeys.list(), queryFn: () => getShareCards(token), enabled: !!token && enabled });

  useEffect(() => {
    if (cards.error) logExceptionError(cards.error, { section: "share-cards/list", userID: user?.id });
  }, [cards.error, user?.id]);

  return { shareCardsData: cards.data, shareCardsIsPending: cards.isPending };
};

// The card as it would look now; asked again when the choices change
export const useShareCardPreview = (card: IShareCardCreate | null) => {
  const { token } = useSession();
  const preview = useQuery({
    queryKey: shareCardKeys.preview(card ?? ({} as IShareCardCreate)),
    queryFn: () => previewShareCard(token, card!),
    // A card needs its materials, or the essay of an essay card
    enabled: !!token && !!card && (card.materialIds.length > 0 || !!card.essayId),
    placeholderData: (previous) => previous,
    staleTime: 30_000,
  });

  return { previewData: preview.data, previewIsFetching: preview.isFetching, previewError: preview.error };
};

export const useCreateShareCard = () => {
  const { token, user } = useSession();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (card: IShareCardCreate) => createShareCard(token, card),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: shareCardKeys.list() }),
    onError: (error) => logExceptionError(error, { section: "share-cards/create", userID: user?.id }),
  });

  return { createShareCard: mutation.mutateAsync, createShareCardIsPending: mutation.isPending };
};

export const useRevokeShareCard = () => {
  const { token, user } = useSession();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id: string) => revokeShareCard(token, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: shareCardKeys.list() }),
    onError: (error) => logExceptionError(error, { section: "share-cards/revoke", userID: user?.id }),
  });

  return { revokeShareCard: mutation.mutateAsync, revokeShareCardIsPending: mutation.isPending };
};
