"use client";

import { create } from "zustand";
import { produce } from "immer";
import type {
  PageSize,
  ResumeContentV1,
  ResumeDesignConfigV1,
} from "@/lib/schemas/resume";

export type SaveStatus = "idle" | "saving" | "saved" | "error" | "conflict";

export interface ResumeDocumentSnapshot {
  title: string;
  targetRole: string;
  templateId: string;
  pageSize: PageSize;
  contentJson: ResumeContentV1;
  designConfig: ResumeDesignConfigV1;
}

interface EditorState {
  resumeId: string | null;
  document: ResumeDocumentSnapshot | null;
  serverRevision: number;
  saveStatus: SaveStatus;
  lastSavedAt: string | null;
  errorMessage: string | null;
  past: ResumeDocumentSnapshot[];
  future: ResumeDocumentSnapshot[];

  hydrate: (params: {
    resumeId: string;
    document: ResumeDocumentSnapshot;
    revision: number;
  }) => void;
  updateDocument: (
    updater: (draft: ResumeDocumentSnapshot) => void,
    recordHistory?: boolean
  ) => void;
  undo: () => void;
  redo: () => void;
  setSaveState: (
    status: SaveStatus,
    options?: { revision?: number; errorMessage?: string | null }
  ) => void;
}

const MAX_HISTORY = 50;

export const useResumeEditorStore = create<EditorState>((set) => ({
  resumeId: null,
  document: null,
  serverRevision: 1,
  saveStatus: "idle",
  lastSavedAt: null,
  errorMessage: null,
  past: [],
  future: [],

  hydrate: ({ resumeId, document, revision }) =>
    set({
      resumeId,
      document,
      serverRevision: revision,
      saveStatus: "saved",
      lastSavedAt: new Date().toISOString(),
      errorMessage: null,
      past: [],
      future: [],
    }),

  updateDocument: (updater, recordHistory = true) =>
    set((state) => {
      if (!state.document) return state;
      const nextDoc = produce(state.document, updater);
      const nextPast = recordHistory
        ? [...state.past.slice(-(MAX_HISTORY - 1)), state.document]
        : state.past;

      return {
        document: nextDoc,
        past: nextPast,
        future: recordHistory ? [] : state.future,
        saveStatus: "idle",
        errorMessage: null,
      };
    }),

  undo: () =>
    set((state) => {
      if (!state.document || state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        document: previous,
        past: state.past.slice(0, -1),
        future: [state.document, ...state.future].slice(0, MAX_HISTORY),
        saveStatus: "idle",
      };
    }),

  redo: () =>
    set((state) => {
      if (!state.document || state.future.length === 0) return state;
      const [next, ...restFuture] = state.future;
      return {
        document: next,
        past: [...state.past, state.document].slice(-MAX_HISTORY),
        future: restFuture,
        saveStatus: "idle",
      };
    }),

  setSaveState: (saveStatus, options) =>
    set((state) => ({
      saveStatus,
      serverRevision: options?.revision ?? state.serverRevision,
      errorMessage: options?.errorMessage ?? null,
      lastSavedAt:
        saveStatus === "saved" ? new Date().toISOString() : state.lastSavedAt,
    })),
}));
