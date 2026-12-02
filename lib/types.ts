export interface Club {
  id: string
  name: string
  description: string
  memberCount: number
  image: string
  avatar: string
  category: string
}

export interface Event {
  id: string
  title: string
  description: string
  club: {
    id: string
    name: string
    avatar: string
  }
  date: string
  time?: string
  venue: string
  status: "UPCOMING" | "TODAY" | "PAST"
  image: string
  attendeeCount: number
  interestedCount: number
}

export interface Comment {
  id: string
  author: {
    id: string
    name: string
    avatar: string
  }
  content: string
  createdAt: string
  votes: number
  userVote: "up" | "down" | null
  replies: Comment[]
}

export interface AISummary {
  summary: string
  sentiment: "positive" | "neutral" | "mixed"
  topTopics: string[]
  keyInsights: string[]
}

export interface AuthUser {
  id: string
  email: string
  name: string
  role: "STUDENT" | "CLUB_ADMIN" | "ADMIN"
  googleLinked: boolean
}
