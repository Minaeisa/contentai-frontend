export interface User {
  _id: string;
  name: string;
  email: string;
  plan: 'free' | 'pro';
  generationsToday: number;
  lastGenerationDate: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface Template {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  fields: TemplateField[];
}

export interface TemplateField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'select';
  placeholder?: string;
  options?: string[];
  required: boolean;
}

export interface ContentItem {
  _id: string;
  templateId: string;
  templateTitle: string;
  fields: Record<string, string>;
  output: string;
  isFavorite: boolean;
  createdAt: string;
}

export interface Stats {
  totalGenerations: number;
  totalFavorites: number;
  generationsToday: number;
  plan: 'free' | 'pro';
  remainingToday: number;
}
