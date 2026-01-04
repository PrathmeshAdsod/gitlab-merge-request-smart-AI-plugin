import dotenv from 'dotenv';
dotenv.config();

export const config = {
  gitlab: {
    token: process.env.GITLAB_PAT || '',
    apiUrl: process.env.CI_API_V4_URL || 'https://gitlab.com/api/v4',
  },
  ai: {
    apiKey: process.env.LLM_API_KEY || '',
  },
  server: {
    port: process.env.PORT || 3000,
  }
};
