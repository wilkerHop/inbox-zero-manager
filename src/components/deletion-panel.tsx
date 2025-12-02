"use client";

import { EmailCluster } from "@/lib/gmail-processor";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Alert, AlertDescription } from "./ui/alert";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "./ui/dialog";
import { Switch } from "./ui/switch";

interface DeletionPanelProps {
  selectedClusters: EmailCluster[];
  onClear: () => void;
}

export function DeletionPanel({ selectedClusters, onClear }: DeletionPanelProps) {
  const [simulationMode, setSimulationMode] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const totalEmails = selectedClusters.reduce((sum, cluster) => sum + cluster.count, 0);
  const messageIds = selectedClusters.flatMap((cluster) => cluster.messageIds);

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/emails/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messageIds,
          simulate: simulationMode,
        }),
      });
      if (!response.ok) throw new Error("Failed to delete emails");
      return response.json();
    },
    onSuccess: (data) => {
      if (!data.simulated) {
        // Refresh email list after actual deletion
        queryClient.invalidateQueries({ queryKey: ["emails"] });
        onClear();
      }
    },
  });

  const handleDelete = () => {
    deleteMutation.mutate();
    setDialogOpen(false);
  };

  if (selectedClusters.length === 0) {
    return null;
  }

  return (
    <Card className="sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <CardHeader>
        <CardTitle className="text-lg">Batch Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Selected:</p>
              <p className="text-2xl font-bold">{selectedClusters.length} clusters</p>
              <p className="text-sm text-muted-foreground">
                {totalEmails} total emails
              </p>
            </div>
            <Badge variant="outline" className="text-lg px-4 py-2">
              {totalEmails}
            </Badge>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="simulation-mode"
              checked={simulationMode}
              onCheckedChange={setSimulationMode}
            />
            <label
              htmlFor="simulation-mode"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Simulation Mode {simulationMode ? "(ON)" : "(OFF)"}
            </label>
          </div>

          {simulationMode && (
            <Alert>
              <AlertDescription>
                Simulation mode is ON. No emails will actually be deleted.
              </AlertDescription>
            </Alert>
          )}

          {!simulationMode && (
            <Alert variant="destructive">
              <AlertDescription>
                ⚠️ DANGER: Simulation mode is OFF. Emails will be moved to trash!
              </AlertDescription>
            </Alert>
          )}

          <div className="flex space-x-2">
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant={simulationMode ? "default" : "destructive"}
                  className="flex-1"
                  disabled={deleteMutation.isPending}
                >
                  {simulationMode ? "Test Delete" : "Delete Emails"}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {simulationMode ? "Simulate Deletion?" : "Delete Emails?"}
                  </DialogTitle>
                  <DialogDescription>
                    {simulationMode
                      ? `This will simulate deleting ${totalEmails} emails from ${selectedClusters.length} clusters. No actual deletion will occur.`
                      : `This will move ${totalEmails} emails from ${selectedClusters.length} clusters to trash. This action can be undone from your Gmail trash within 30 days.`}
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    variant={simulationMode ? "default" : "destructive"}
                    onClick={handleDelete}
                    disabled={deleteMutation.isPending}
                  >
                    {deleteMutation.isPending
                      ? "Processing..."
                      : simulationMode
                      ? "Simulate"
                      : "Confirm Delete"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button variant="outline" onClick={onClear}>
              Clear Selection
            </Button>
          </div>

          {deleteMutation.isSuccess && (
            <Alert variant={deleteMutation.data.simulated ? "default" : "destructive"}>
              <AlertDescription>
                {deleteMutation.data.message}
              </AlertDescription>
            </Alert>
          )}

          {deleteMutation.isError && (
            <Alert variant="destructive">
              <AlertDescription>
                Failed to delete emails. Please try again.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
