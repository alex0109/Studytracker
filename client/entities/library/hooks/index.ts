"use client";

import { useEffect } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSession } from "@/shared/context";
import { logExceptionError } from "@/shared/lib";
import { getLibraryItem, getLibraryPage, getMyLibraryRequests } from "../api";
import { libraryKeys } from "../lib";
import { ILibraryItem, ILibraryPage, ILibraryPageParams, ILibraryRequest } from "../model";

export const useLibraryPage = (params: ILibraryPageParams, initialData?: ILibraryPage | null) => {
  const { token, user } = useSession();

  const page = useQuery<ILibraryPage, Error>({
    // Who asks is part of the key: the page rendered on the server is a guest's, and once the session is known
    // a new key fetches the signed-in page, with what is already the user's marked
    queryKey: [...libraryKeys.list(params), user?.id ?? "guest"],
    queryFn: () => getLibraryPage(token, params),
    initialData: initialData ?? undefined,
    // The server's page is the same for everyone: with an account it is asked again for what is yours
    ...(token ? { staleTime: 0 } : {}),
    // The previous results stay while the next search or page loads
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (page.error) logExceptionError(page.error, { section: "library", userID: user?.id });
  }, [page.error, user?.id]);

  return {
    libraryPageData: page.data,
    libraryPageIsPending: page.isPending,
    libraryPageIsFetching: page.isFetching,
    libraryPageError: page.error,
  };
};

export const useLibraryItem = (itemId: string, initialData?: ILibraryItem | null) => {
  const { token, user } = useSession();
  const hasAnonymousCopy = !!initialData && !!token;

  const item = useQuery<ILibraryItem, Error>({
    // As with the page: a guest's copy first, the user's own once the session is known
    queryKey: [...libraryKeys.detail(itemId), user?.id ?? "guest"],
    queryFn: () => getLibraryItem(token, itemId),
    enabled: !!itemId,
    initialData: initialData ?? undefined,
    // Library content never changes in place, only through a reviewed request. The server's copy is
    // the same for everyone: with an account it is asked again for what is yours
    staleTime: hasAnonymousCopy ? 0 : 5 * 60_000,
  });

  useEffect(() => {
    if (item.error) logExceptionError(item.error, { section: `library/${itemId}`, userID: user?.id });
  }, [item.error, itemId, user?.id]);

  return {
    libraryItemData: item.data,
    libraryItemIsPending: item.isPending,
    libraryItemError: item.error,
  };
};

export const useMyLibraryRequests = () => {
  const { token, user } = useSession();

  const requests = useQuery<ILibraryRequest[], Error>({
    queryKey: libraryKeys.requests(),
    queryFn: () => getMyLibraryRequests(token),
    enabled: !!token,
  });

  useEffect(() => {
    if (requests.error) logExceptionError(requests.error, { section: "library/requests", userID: user?.id });
  }, [requests.error, user?.id]);

  return {
    libraryRequestsData: requests.data,
    libraryRequestsIsPending: requests.isPending,
  };
};
