export type MarketStatus = "OPEN" | "CLOSED" | "RESOLVED";
export type Result = "YES" | "NO";

export interface Market {
  id: string;
  title: string;
  description: string;
  category: string;
  closeDate: string;
  status: MarketStatus;
  resolutionSource: string;
  yesPoints: number;
  noPoints: number;
  result?: Result | null;
  createdAt: string;
  probability?: { yes: number; no: number };
  predictorCount?: number;
  commentCount?: number;
}

export interface Prediction {
  id: string;
  userId: string;
  marketId: string;
  prediction: string;
  pointsStaked: number;
  createdAt: string;
  user?: { id: string; username: string };
  market?: {
    id: string;
    title: string;
    status: string;
    result?: Result | null;
    closeDate: string;
  };
}

export interface Comment {
  id: string;
  marketId: string;
  userId: string;
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  user: { id: string; username: string };
  reactions?: { reactionType: string; userId: string }[];
  _count?: { reactions: number };
  replies?: Comment[];
}

export interface LeaderboardUser {
  rank: number;
  id: string;
  username: string;
  points: number;
  accuracy: number;
  streak: number;
}
