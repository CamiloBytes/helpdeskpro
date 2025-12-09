import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

// GET /api/users/agents - Get all users with AGENT role
export async function GET() {
    try {
        const session = await auth();

        if (!session || !session.user) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        // Only agents can fetch the list of agents
        const { role } = session.user as { role: "CLIENT" | "AGENT"; id: string };

        if (role !== "AGENT") {
            return new NextResponse("Forbidden - Only agents can access this resource", { status: 403 });
        }

        // Fetch all users with AGENT role
        const agents = await db.user.findMany({
            where: {
                role: "AGENT",
            },
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
            },
            orderBy: {
                name: "asc",
            },
        });

        return NextResponse.json(agents);
    } catch (error) {
        console.error("[AGENTS_GET]", error);
        return new NextResponse("Internal error", { status: 500 });
    }
}
