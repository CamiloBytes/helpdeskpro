import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

// GET /api/comments?ticketId=xxx - Get comments for a ticket
export async function GET(request: NextRequest) {
    try {
        const session = await auth();

        if (!session || !session.user) {
            return NextResponse.json(
                { error: "Unauthorized. Please login to access this resource." },
                { status: 401 }
            );
        }

        const { role, id: userId } = session.user as { role: "CLIENT" | "AGENT"; id: string };
        const searchParams = request.nextUrl.searchParams;
        const ticketId = searchParams.get("ticketId");

        if (!ticketId) {
            return NextResponse.json(
                { error: "ticketId query parameter is required" },
                { status: 400 }
            );
        }

        // Check if ticket exists
        const ticket = await db.ticket.findUnique({
            where: { id: ticketId },
        });

        if (!ticket) {
            return NextResponse.json(
                { error: "Ticket not found" },
                { status: 404 }
            );
        }

        // Clients can only view comments on their own tickets
        if (role === "CLIENT" && ticket.createdById !== userId) {
            return NextResponse.json(
                { error: "Forbidden. You can only view comments on your own tickets." },
                { status: 403 }
            );
        }

        // Fetch comments with author information
        const comments = await db.comment.findMany({
            where: { ticketId },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                        role: true,
                    },
                },
            },
            orderBy: {
                createdAt: "asc", // Oldest first
            },
        });

        return NextResponse.json(comments);
    } catch (error) {
        console.error("[COMMENTS_GET]", error);
        return NextResponse.json(
            {
                error: "Internal server error occurred while fetching comments.",
                message: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        );
    }
}

// POST /api/comments - Create a new comment
export async function POST(req: Request) {
    try {
        const session = await auth();

        if (!session || !session.user) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const { role, id: userId } = session.user as { role: "CLIENT" | "AGENT"; id: string };
        const body = await req.json();
        const { ticketId, message } = body;

        // Validate required fields
        if (!ticketId || !message) {
            return NextResponse.json(
                { error: "ticketId and message are required" },
                { status: 400 }
            );
        }

        if (typeof message !== "string" || message.trim().length === 0) {
            return NextResponse.json(
                { error: "message must be a non-empty string" },
                { status: 400 }
            );
        }

        // Check if ticket exists
        const ticket = await db.ticket.findUnique({
            where: { id: ticketId },
        });

        if (!ticket) {
            return NextResponse.json(
                { error: "Ticket not found" },
                { status: 404 }
            );
        }

        // Clients can only comment on their own tickets
        if (role === "CLIENT" && ticket.createdById !== userId) {
            return NextResponse.json(
                { error: "Forbidden. You can only comment on your own tickets." },
                { status: 403 }
            );
        }

        // Create the comment
        const comment = await db.comment.create({
            data: {
                message: message.trim(),
                ticketId,
                authorId: userId,
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                        role: true,
                    },
                },
            },
        });

        return NextResponse.json(comment, { status: 201 });
    } catch (error) {
        console.error("[COMMENTS_POST]", error);
        return NextResponse.json(
            {
                error: "Internal server error occurred while creating comment.",
                message: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        );
    }
}
