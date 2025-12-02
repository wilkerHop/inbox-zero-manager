import Bottleneck from "bottleneck";
import { google } from "googleapis";

// Rate limiter: 250 requests per second per user (Google's limit)
const limiter = new Bottleneck({
  maxConcurrent: 10,
  minTime: 4, // 250 requests/second = 4ms between requests
});

export interface GmailClientConfig {
  accessToken: string;
  refreshToken?: string;
}

export class GmailClient {
  private auth;
  private gmail;

  constructor(config: GmailClientConfig) {
    this.auth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.NEXTAUTH_URL + "/api/auth/callback/google"
    );

    this.auth.setCredentials({
      access_token: config.accessToken,
      refresh_token: config.refreshToken,
    });

    this.gmail = google.gmail({ version: "v1", auth: this.auth });
  }

  // Fetch messages with pagination
  async listMessages(query: string = "is:unread", pageToken?: string, maxResults: number = 500) {
    return limiter.schedule(async () => {
      const response = await this.gmail.users.messages.list({
        userId: "me",
        q: query,
        maxResults,
        pageToken,
      });

      return {
        messages: response.data.messages || [],
        nextPageToken: response.data.nextPageToken,
        resultSizeEstimate: response.data.resultSizeEstimate || 0,
      };
    });
  }

  // Get message details
  async getMessage(messageId: string) {
    return limiter.schedule(async () => {
      const response = await this.gmail.users.messages.get({
        userId: "me",
        id: messageId,
        format: "metadata",
        metadataHeaders: ["From", "Subject", "Date"],
      });

      return response.data;
    });
  }

  // Batch delete messages (simulation mode support)
  async batchDelete(messageIds: string[], simulate: boolean = false) {
    if (simulate) {
      return {
        success: true,
        message: `SIMULATION: Would have deleted ${messageIds.length} emails`,
        deletedCount: messageIds.length,
        simulated: true,
      };
    }

    return limiter.schedule(async () => {
      await this.gmail.users.messages.batchDelete({
        userId: "me",
        requestBody: {
          ids: messageIds,
        },
      });

      return {
        success: true,
        message: `Deleted ${messageIds.length} emails`,
        deletedCount: messageIds.length,
        simulated: false,
      };
    });
  }

  // Trash messages instead of permanent delete
  async batchTrash(messageIds: string[], simulate: boolean = false) {
    if (simulate) {
      return {
        success: true,
        message: `SIMULATION: Would have trashed ${messageIds.length} emails`,
        trashedCount: messageIds.length,
        simulated: true,
      };
    }

    let trashedCount = 0;
    
    // Trash messages in smaller batches to respect rate limits
    for (const messageId of messageIds) {
      await limiter.schedule(async () => {
        await this.gmail.users.messages.trash({
          userId: "me",
          id: messageId,
        });
        trashedCount++;
      });
    }

    return {
      success: true,
      message: `Trashed ${trashedCount} emails`,
      trashedCount,
      simulated: false,
    };
  }
}
