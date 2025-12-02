import { auth } from "@/lib/auth";
import { GmailClient } from "@/lib/gmail-client";
import { processEmails } from "@/lib/gmail-processor";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    
    if (!session || !session.accessToken) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get page token from query params
    const searchParams = request.nextUrl.searchParams;
    const pageToken = searchParams.get("pageToken") || undefined;

    // Initialize Gmail client
    const client = new GmailClient({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    });

    // Process emails
    const result = await processEmails(client, pageToken);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching emails:", error);
    return NextResponse.json(
      { error: "Failed to fetch emails" },
      { status: 500 }
    );
  }
}
