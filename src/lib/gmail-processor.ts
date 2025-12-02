import { GmailClient } from "./gmail-client";

export interface EmailCluster {
  id: string;
  domain: string;
  senderEmail: string;
  count: number;
  subjects: string[];
  dateRange: {
    start: string;
   end: string;
  };
  messageIds: string[];
}

export interface EmailMessage {
  id: string;
  from: string;
  subject: string;
  date: string;
}

/**
 * Process emails and group them into clusters by sender domain
 */
export async function processEmails(
  client: GmailClient,
  pageToken?: string
): Promise<{
  clusters: EmailCluster[];
  nextPageToken?: string;
  totalFetched: number;
}> {
  // Fetch messages
  const { messages, nextPageToken } = await client.listMessages(
    "is:unread",
    pageToken,
    500 // Fetch 500 at a time
  );

  if (!messages || messages.length === 0) {
    return {
      clusters: [],
      totalFetched: 0,
    };
  }

  // Fetch details for all messages
  const emailDetails: EmailMessage[] = [];
  
  for (const message of messages) {
    if (!message.id) continue;
    
    try {
      const details = await client.getMessage(message.id);
      const headers = details.payload?.headers || [];
      
      const from = headers.find((h) => h.name?.toLowerCase() === "from")?.value || "Unknown";
      const subject = headers.find((h) => h.name?.toLowerCase() === "subject")?.value || "(No Subject)";
      const date = headers.find((h) => h.name?.toLowerCase() === "date")?.value || new Date().toISOString();
      
      emailDetails.push({
        id: message.id,
        from,
        subject,
        date,
      });
    } catch (error) {
      console.error(`Failed to fetch message ${message.id}:`, error);
    }
  }

  // Group by sender domain
  const clusterMap = new Map<string, EmailCluster>();

  for (const email of emailDetails) {
    // Extract domain from email
    const emailMatch = email.from.match(/<(.+)>/) || email.from.match(/([^\s]+@[^\s]+)/);
    const senderEmail = emailMatch ? emailMatch[1] || emailMatch[0] : email.from;
    const domain = senderEmail.split("@")[1] || senderEmail;

    const key = domain.toLowerCase();

    if (!clusterMap.has(key)) {
      clusterMap.set(key, {
        id: key,
        domain,
        senderEmail,
        count: 0,
        subjects: [],
        dateRange: {
          start: email.date,
          end: email.date,
        },
        messageIds: [],
      });
    }

    const cluster = clusterMap.get(key)!;
    cluster.count++;
    cluster.messageIds.push(email.id);
    
    // Add subject if not already included (limit to 5 unique subjects)
    if (cluster.subjects.length < 5 && !cluster.subjects.includes(email.subject)) {
      cluster.subjects.push(email.subject);
    }
    
    // Update date range
    const emailDate = new Date(email.date);
    const startDate = new Date(cluster.dateRange.start);
    const endDate = new Date(cluster.dateRange.end);
    
    if (emailDate < startDate) {
      cluster.dateRange.start = email.date;
    }
    if (emailDate > endDate) {
      cluster.dateRange.end = email.date;
    }
  }

  // Convert map to array and sort by count (descending)
  const clusters = Array.from(clusterMap.values()).sort((a, b) => b.count - a.count);

  return {
    clusters,
    nextPageToken: nextPageToken || undefined,
    totalFetched: emailDetails.length,
  };
}
