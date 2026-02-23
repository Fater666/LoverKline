export interface AISettings {
  provider: 'gemini' | 'custom';
  baseUrl: string;
  apiKey: string;
  model: string;
}

export const defaultSettings: AISettings = {
  provider: 'gemini',
  baseUrl: '',
  apiKey: '',
  model: 'gemini-3.1-pro-preview',
};

export function loadSettings(): AISettings {
  try {
    const saved = localStorage.getItem('destiny_ai_settings');
    return saved ? JSON.parse(saved) : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: AISettings) {
  localStorage.setItem('destiny_ai_settings', JSON.stringify(settings));
}
