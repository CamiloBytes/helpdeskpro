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
        console.error("Error fetching ticket:", error);
        return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
    }
}

// PATCH: Update a ticket
// PATCH: Update a ticket
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth()

        // Check authentication
        if (!session || !session.user) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const { id: ticketId } = await params;
        const body = await request.json()
        const { title, description, status, priority, assignedToId } = body

        // Verify ticket existence
        const existingTicket = await db.ticket.findUnique({
            where: { id: ticketId },
        })

        if (!existingTicket) {
            return NextResponse.json({ error: "Ticket no encontrado" }, { status: 404 })
        }

        // Access control logic
        if (session.user.role !== "AGENT") {
            // Clients can only update their own tickets
            if (existingTicket.createdById !== session.user.id) {
                return NextResponse.json({ error: "No autorizado" }, { status: 403 })
            }

            // Clients can only update title and description
            if (status || priority || assignedToId) {
                return NextResponse.json(
                    { error: "No tienes permisos para modificar estos campos" },
                    { status: 403 }
                )
            }
        }

        // Prepare update data
        const updateData: any = {}
        if (title) updateData.title = title
        if (description) updateData.description = description

        // Agent-only fields
        if (session.user.role === "AGENT") {
            if (status) updateData.status = status
            if (priority) updateData.priority = priority
            if (assignedToId !== undefined) updateData.assignedToId = assignedToId
        }

        // Execute update
        const updatedTicket = await db.ticket.update({
            where: { id: ticketId },
            data: updateData,
            include: {
                createdBy: {
                    select: { id: true, name: true, email: true, image: true },
                },
                assignedTo: {
                    select: { id: true, name: true, email: true, image: true },
                },
            },
        })

        return NextResponse.json(updatedTicket)
    } catch (error) {
        console.error("Error updating ticket:", error)
        return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
    }
}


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
