"use client";

import { useSyncExternalStore } from "react";
import { stuartInvitation } from "../model/invitation";

export const useStuartInvitation = () =>
  useSyncExternalStore(
    stuartInvitation.subscribe,
    stuartInvitation.get,
    () => null,
  );
