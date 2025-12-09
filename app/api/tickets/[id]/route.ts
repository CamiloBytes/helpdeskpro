import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

// GET /api/tickets/[id] - Get single ticket by ID
export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session || !session.user) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const { role, id: userId } = session.user as { role: "CLIENT" | "AGENT"; id: string };
        const { id: ticketId } = await params;

        const ticket = await db.ticket.findUnique({
            where: { id: ticketId },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                    },
                },
                assignedTo: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                    },
                },
                comments: {
                    include: {
                        author: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                image: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: "asc",
                    },
                },
            },
        });

        if (!ticket) {
            return new NextResponse("Ticket not found", { status: 404 });
        }

        // Clients can only view their own tickets
        if (role === "CLIENT" && ticket.createdById !== userId) {
            return new NextResponse("Forbidden", { status: 403 });
        }

        return NextResponse.json(ticket);
    } catch (error) {
        console.error("[TICKET_GET]", error);
        return new NextResponse("Internal error", { status: 500 });
    }
}

// PATCH /api/tickets/[id] - Update ticket
export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session || !session.user) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const { role, id: userId } = session.user as { role: "CLIENT" | "AGENT"; id: string };
        const { id: ticketId } = await params;

        // Check if ticket exists and user has access
        const existingTicket = await db.ticket.findUnique({
            where: { id: ticketId },
        });

        if (!existingTicket) {
            return new NextResponse("Ticket not found", { status: 404 });
        }

        // Clients can only update their own tickets
        if (role === "CLIENT" && existingTicket.createdById !== userId) {
            return new NextResponse("Forbidden", { status: 403 });
        }

        const body = await req.json();
        const { status, priority, assignedToId, title, description } = body;

        // Build update data based on role
        const updateData: any = {};

        if (role === "AGENT") {
            // Agents can update everything
            if (status) updateData.status = status;
            if (priority) updateData.priority = priority;
            if (assignedToId !== undefined) updateData.assignedToId = assignedToId;
            if (title) updateData.title = title;
            if (description) updateData.description = description;
        } else {
            // Clients can only update title and description of their own tickets
            if (title) updateData.title = title;
            if (description) updateData.description = description;
        }

        if (Object.keys(updateData).length === 0) {
            return new NextResponse("No valid fields to update", { status: 400 });
        }

        const updatedTicket = await db.ticket.update({
            where: { id: ticketId },
            data: updateData,
            include: {
                createdBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                    },
                },
                assignedTo: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                    },
                },
            },
        });

        return NextResponse.json(updatedTicket);
    } catch (error) {
        console.error("[TICKET_PATCH]", error);
        return new NextResponse("Internal error", { status: 500 });
    }
}

// DELETE /api/tickets/[id] - Delete ticket (Agent only)
export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session || !session.user) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const { role } = session.user as { role: "CLIENT" | "AGENT"; id: string };
        const { id: ticketId } = await params;

        // Only agents can delete tickets
        if (role !== "AGENT") {
            return new NextResponse("Forbidden - Only agents can delete tickets", { status: 403 });
        }

        const ticket = await db.ticket.findUnique({
            where: { id: ticketId },
        });

        if (!ticket) {
            return new NextResponse("Ticket not found", { status: 404 });
        }

        // Delete ticket (cascade will delete comments)
        await db.ticket.delete({
            where: { id: ticketId },
        });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        console.error("[TICKET_DELETE]", error);
        return new NextResponse("Internal error", { status: 500 });
    }
}
