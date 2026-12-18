import axiosInstance from './axios';
import type { Analysis, AnalysisStats } from '../types';

export const analysisApi = {
  // Upload et analyser une image
  upload: async (file: File): Promise<Analysis> => {
    const formData = new FormData();
    formData.append('image', file);

    const response = await axiosInstance.post<Analysis>('/analysis/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Liste des analyses de l'utilisateur
  getUserAnalyses: async (): Promise<Analysis[]> => {
    const response = await axiosInstance.get<Analysis[]>('/analysis/user');
    return response.data;
  },

  // Détails d'une analyse
  getAnalysis: async (id: string): Promise<Analysis> => {
    const response = await axiosInstance.get<Analysis>(`/analysis/${id}`);
    return response.data;
  },

  // Alias pour getAnalysis (pour compatibilité)
  getById: async (id: string): Promise<Analysis> => {
    const response = await axiosInstance.get<Analysis>(`/analysis/${id}`);
    return response.data;
  },

  // Supprimer une analyse
  deleteAnalysis: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/analysis/${id}`);
  },

  // Statistiques utilisateur
  getStats: async (): Promise<AnalysisStats> => {
    const response = await axiosInstance.get<AnalysisStats>('/analysis/stats');
    return response.data;
  },
};
