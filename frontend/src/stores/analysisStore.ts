import { create } from 'zustand';
import type { Analysis, AnalysisStats } from '../types';
import { analysisApi } from '../api/analysisApi';

interface AnalysisState {
  analyses: Analysis[];
  currentAnalysis: Analysis | null;
  stats: AnalysisStats | null;
  isUploading: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  uploadImage: (file: File) => Promise<Analysis>;
  loadAnalyses: () => Promise<void>;
  loadAnalysis: (id: string) => Promise<void>;
  deleteAnalysis: (id: string | number) => Promise<void>;
  loadStats: () => Promise<void>;
  clearError: () => void;
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  analyses: [],
  currentAnalysis: null,
  stats: null,
  isUploading: false,
  isLoading: false,
  error: null,

  uploadImage: async (file) => {
    set({ isUploading: true, error: null });
    try {
      const analysis = await analysisApi.upload(file);
      set((state) => ({
        analyses: [analysis, ...state.analyses],
        currentAnalysis: analysis,
        isUploading: false,
      }));
      return analysis;
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Erreur lors de l\'upload',
        isUploading: false 
      });
      throw error;
    }
  },

  loadAnalyses: async () => {
    set({ isLoading: true, error: null });
    try {
      const analyses = await analysisApi.getUserAnalyses();
      set({ analyses, isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Erreur de chargement',
        isLoading: false 
      });
    }
  },

  loadAnalysis: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const analysis = await analysisApi.getAnalysis(id);
      set({ currentAnalysis: analysis, isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Analyse introuvable',
        isLoading: false 
      });
    }
  },

  deleteAnalysis: async (id) => {
    const stringId = String(id);
    try {
      await analysisApi.deleteAnalysis(stringId);
      set((state) => ({
        analyses: state.analyses.filter((a) => String(a.id) !== stringId),
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Erreur de suppression' });
      throw error;
    }
  },

  loadStats: async () => {
    try {
      const stats = await analysisApi.getStats();
      set({ stats });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Erreur de chargement des stats' });
    }
  },

  clearError: () => set({ error: null }),
}));
