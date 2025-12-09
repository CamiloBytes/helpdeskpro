import axios from "axios";

// Types
export interface CreateCommentInput {
    ticketId: string;
    message: string;
}

export interface CommentAuthor {
    id: string;
    name: string | null;
    email: string;
    image?: string | null;
    role: "CLIENT" | "AGENT";
}

export interface Comment {
    id: string;
    message: string;
    ticketId: string;
    authorId: string;
    author: CommentAuthor;
    createdAt: string;
}

// Axios instance with default config
const api = axios.create({
    baseURL: "/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Error handler
const handleError = (error: any) => {
    if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error || error.message || "An error occurred";
        throw new Error(message);
    }
    throw error;
};

/**
 * Get all comments for a specific ticket
 */
export async function getCommentsByTicket(ticketId: string): Promise<Comment[]> {
    try {
        const response = await api.get<Comment[]>(`/comments?ticketId=${ticketId}`);
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
}

/**
 * Create a new comment on a ticket
 */
export async function createComment(data: CreateCommentInput): Promise<Comment> {
    try {
        const response = await api.post<Comment>("/comments", data);
        return response.data;
    } catch (error) {
        throw handleError(error);
    }
}
