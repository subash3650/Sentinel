export interface Comment {
  id: string;
  text: string;
  timestamp: string;
  sentiment: 'positive' | 'negative' | 'neutral' | 'questions' | 'attention';
}

export interface SentimentCounts {
  positive: number;
  negative: number;
  neutral: number;
  questions: number;
  attention: number;
}

export interface AnalysisHistory {
  id: string;
  url: string;
  timestamp: string;
  thumbnail: string;
  publishedAt: string;
  totalComments: number;
  sentimentCounts: SentimentCounts;
}