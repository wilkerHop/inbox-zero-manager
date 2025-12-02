"use client";

import { EmailCluster } from "@/lib/gmail-processor";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Checkbox } from "./ui/checkbox";

interface ClusterCardProps {
  cluster: EmailCluster;
  isSelected: boolean;
  onToggle: () => void;
}

export function ClusterCard({ cluster, isSelected, onToggle }: ClusterCardProps) {
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  const dateRange =
    cluster.dateRange.start === cluster.dateRange.end
      ? formatDate(cluster.dateRange.start)
      : `${formatDate(cluster.dateRange.start)} - ${formatDate(cluster.dateRange.end)}`;

  return (
    <Card
      className={`cursor-pointer transition-all ${
        isSelected ? "ring-2 ring-blue-500" : ""
      } hover:shadow-md mb-4`}
      onClick={onToggle}
    >
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="flex items-center space-x-3 flex-1">
          <Checkbox checked={isSelected} onCheckedChange={onToggle} />
          <div className="flex-1">
            <CardTitle className="text-lg">
              {cluster.domain}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {cluster.senderEmail}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end space-y-2">
          <Badge variant="secondary" className="text-sm">
            {cluster.count} {cluster.count === 1 ? "email" : "emails"}
          </Badge>
          <span className="text-xs text-muted-foreground">{dateRange}</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          <p className="text-sm font-semibold">Recent subjects:</p>
          <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
            {cluster.subjects.slice(0, 3).map((subject, idx) => (
              <li key={idx} className="truncate">
                {subject}
              </li>
            ))}
            {cluster.subjects.length > 3 && (
              <li className="text-xs italic">
                and {cluster.subjects.length - 3} more...
              </li>
            )}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
