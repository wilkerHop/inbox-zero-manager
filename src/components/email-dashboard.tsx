"use client";

import { EmailCluster } from "@/lib/gmail-processor";
import { useQuery } from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef, useState } from "react";
import { ClusterCard } from "./cluster-card";
import { DeletionPanel } from "./deletion-panel";
import { Alert, AlertDescription } from "./ui/alert";

export function EmailDashboard() {
  const [selectedClusters, setSelectedClusters] = useState<Set<string>>(new Set());
  const [pageToken, setPageToken] = useState<string | undefined>();
  const parentRef = useRef<HTMLDivElement>(null);

  // Fetch emails
  const { data, isLoading, error } = useQuery({
    queryKey: ["emails", pageToken],
    queryFn: async () => {
      const url = pageToken
        ? `/api/emails/fetch?pageToken=${pageToken}`
        : "/api/emails/fetch";
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch emails");
      return response.json();
    },
  });

  const clusters: EmailCluster[] = data?.clusters || [];

  // Virtual scrolling
  const rowVirtualizer = useVirtualizer({
    count: clusters.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 150,
    overscan: 5,
  });

  const toggleCluster = (clusterId: string) => {
    setSelectedClusters((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(clusterId)) {
        newSet.delete(clusterId);
      } else {
        newSet.add(clusterId);
      }
      return newSet;
    });
  };

  const toggleAll = () => {
    if (selectedClusters.size === clusters.length) {
      setSelectedClusters(new Set());
    } else {
      setSelectedClusters(new Set(clusters.map((c) => c.id)));
    }
  };

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          Failed to load emails. Please try again.
        </AlertDescription>
      </Alert>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-lg">Loading emails...</div>
      </div>
    );
  }

  if (clusters.length === 0) {
    return (
      <Alert>
        <AlertDescription>
          No unread emails found. Your inbox is clean! 🎉
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          Email Clusters ({clusters.length})
        </h2>
        <button
          onClick={toggleAll}
          className="text-sm text-blue-600 hover:underline"
        >
          {selectedClusters.size === clusters.length
            ? "Deselect All"
            : "Select All"}
        </button>
      </div>

      {/* Virtual scrolling container */}
      <div
        ref={parentRef}
        className="h-[600px] overflow-auto border rounded-lg p-4"
      >
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: "100%",
            position: "relative",
          }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const cluster = clusters[virtualRow.index];
            return (
              <div
                key={cluster.id}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <ClusterCard
                  cluster={cluster}
                  isSelected={selectedClusters.has(cluster.id)}
                  onToggle={() => toggleCluster(cluster.id)}
                />
              </div>
            );
          })}
        </div>
      </div>

      {data?.nextPageToken && (
        <button
          onClick={() => setPageToken(data.nextPageToken)}
          className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Load More
        </button>
      )}

      <DeletionPanel
        selectedClusters={Array.from(selectedClusters).map((id) =>
          clusters.find((c) => c.id === id)
        ).filter((c): c is EmailCluster => c !== undefined)}
        onClear={() => setSelectedClusters(new Set())}
      />
    </div>
  );
}
