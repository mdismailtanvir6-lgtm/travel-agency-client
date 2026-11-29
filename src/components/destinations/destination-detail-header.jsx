"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import EditDestinationForm from "@/components/destinations/EditDestinationForm";
import { deleteDestination } from "@/lib/destinations";
import { toast } from "@/components/ui/toast";

export function DestinationDetailHeader({ destination }) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const router = useRouter();

  const destinationId = destination?._id || destination?.id;

  const onDelete = async () => {
    if (!destinationId) {
      toast.add({
        type: "error",
        title: "Destination ID is missing",
      });
      return;
    }

    try {
      setIsDeleting(true);
      const result = await deleteDestination(destinationId);

      if (result?.success === false) {
        throw new Error(result.message || "Failed to delete destination");
      }

      setIsDeleteOpen(false);
      toast.add({
        type: "success",
        title: "Destination deleted successfully",
      });
      router.push("/destinations");
      router.refresh();
    } catch (error) {
      console.error("Destination deletion failed:", error);
      toast.add({
        type: "error",
        title: `${error.message}`,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <Link
        href="/destinations"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft size={16} />
        Back to Destinations
      </Link>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={!destinationId}
          onClick={() => setIsEditOpen(true)}
          className="h-9 gap-2 px-4"
        >
          <Pencil size={14} />
          Edit
        </Button>

        <Button
          variant="destructive"
          size="sm"
          disabled={!destinationId}
          onClick={() => setIsDeleteOpen(true)}
          className="h-9 gap-2 border border-destructive/30 px-4"
        >
          <Trash2 size={14} />
          Delete
        </Button>
      </div>

      {/* ==== edit destination form ==== */}
      {isEditOpen && (
        <EditDestinationForm
          destination={destination}
          open={isEditOpen}
          onOpenChange={setIsEditOpen}
        />
      )}

      {/* ==== delete confirmation ==== */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this destination?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove
              {destination?.name ? ` "${destination.name}"` : " this destination"}
              . This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>

            <Button
              variant="destructive"
              disabled={isDeleting}
              onClick={onDelete}
              className="border border-destructive/30"
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
