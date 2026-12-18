// Types globaux de l'application SkinScan

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  firstName?: string;
  lastName?: string;
  expiresAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface Analysis {
  id: string | number;
  userId: string;
  imageUrl: string;
  imageName?: string;
  
  // CNN Model (always present - backward compatibility)
  predictedClass: string;
  confidence: number;
  scores: Record<string, number>;
  scoresJson?: string;
  
  // New dual-model fields
  predictedClassCnn?: string;
  confidenceCnn?: number;
  scoresCnn?: Record<string, number> | string;
  
  // Mamba Model (optional)
  predictedClassMamba?: string | null;
  confidenceMamba?: number | null;
  scoresMamba?: Record<string, number> | null;
  scoresJsonMamba?: string | null;
  
  // Comparison
  modelsAgree?: boolean | null;
  confidenceDifference?: number | null;
  
  processingTime?: number;
  createdAt: string;
}

export interface AnalysisStats {
  totalAnalyses: number;
  byClass: Array<{
    className: string;
    count: number;
  }>;
  averageConfidence: number;
  lastAnalysisDate?: string;
}

export interface ApiError {
  message: string;
  error?: string;
}
