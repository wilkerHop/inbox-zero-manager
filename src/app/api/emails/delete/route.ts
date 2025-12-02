import { auth } from "@/lib/auth";
import { GmailClient } from "@/lib/gmail-client";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    
    if (!session || !session.accessToken) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { messageIds, simulate = true } = body;

    if (!Array.isArray(messageIds) || messageIds.length === 0) {
      return NextResponse.json(
        { error: "messageIds must be a non-empty array" },
        { status: 400 }
      );
    }

    // Initialize Gmail client
    const client = new GmailClient({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    });

    // Batch trash (safer than delete)
    const result = await client.batchTrash(messageIds, simulate);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error deleting emails:", error);
    return NextResponse.json(
      { error: "Failed to delete emails" },
      { status: 500 }
    );
  }
}
