// Types
export interface CreateTicketInput {
    title: string;
    description: string;
    priority?: "LOW" | "MEDIUM" | "HIGH";
}

export interface UpdateTicketInput {
    title?: string;
    description?: string;
    status?: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
    priority?: "LOW" | "MEDIUM" | "HIGH";
    assignedToId?: string | null;
}

export interface TicketUser {
    id: string;
    name: string | null;
    email: string;
    image?: string | null;
}

export interface Comment {
    id: string;
    message: string;
    author: TicketUser & { role: "CLIENT" | "AGENT" };
    createdAt: string;
}

export interface Ticket {
    id: string;
    title: string;
    description: string;
    status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
    priority: "LOW" | "MEDIUM" | "HIGH";
    createdBy: TicketUser;
    assignedTo: TicketUser | null;
    createdAt: string;
    updatedAt: string;
    comments?: Comment[];
    _count?: {
        comments: number;
    };
}

export interface TicketSearchParams {
    q?: string;
    status?: string;
    priority?: string;
    assignedToId?: string;
    createdById?: string;
    dateFrom?: string;
    dateTo?: string;
    limit?: number;
    offset?: number;
}

export interface TicketSearchResponse {
    tickets: Ticket[];
    total: number;
    limit: number;
    offset: number;
}