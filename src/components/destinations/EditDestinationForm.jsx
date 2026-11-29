"use client";

import React, { useState } from "react";
import { Save, X } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { updateDestination } from "@/lib/destinations";
import { toast } from "@/components/ui/toast";
import { Spinner } from "@/components/ui/spinner";

export default function EditDestinationForm({ destination, open, onOpenChange }) {
  const [category, setCategory] = useState(destination?.category || "Beach");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();

  const inputClass =
    "h-10 rounded-none border-input bg-muted/60 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-[#179ec2]";

  const onSubmit = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);
    const rawData = Object.fromEntries(formData.entries());

    // Convert form values into the correct data types.
    const data = {
      ...rawData,
      category,
      averageCost: Number(rawData.averageCost),
    };

    try {
      setIsSubmitting(true);
      const result = await updateDestination(destination._id, data);

      if (result?.success === false) {
        throw new Error(result.message || "Failed to update destination");
      }

      toast.add({
        type: "success",
        title: "Destination updated successfully",
      });
      onOpenChange(false);
      router.refresh();
    } catch (error) {
      console.error("Destination update failed:", error);
      toast.add({
        type: "error",
        title: `${error.message}`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* === showing spinner while isSubmitting true ===== */}
      {isSubmitting && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <Spinner className="h-10 w-10 text-[#179ec2]" />
            <p className="text-sm font-medium text-foreground">
              Saving changes...
            </p>
          </div>
        </div>
      )}

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Destination</DialogTitle>
            <DialogDescription>
              Update the package details and save your changes.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-5" onSubmit={onSubmit}>
            {/* Destination Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Destination Name</Label>
              <Input
                id="name"
                name="name"
                defaultValue={destination?.name}
                placeholder="Mount Kilimanjaro Climbing"
                className={inputClass}
                required
              />
            </div>

            {/* Country and City */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  name="country"
                  defaultValue={destination?.country}
                  placeholder="Tanzania"
                  className={inputClass}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  name="city"
                  defaultValue={destination?.city}
                  placeholder="Moshi"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Category and Cost */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="category" className={inputClass}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Beach">Beach</SelectItem>
                    <SelectItem value="Historical">Historical</SelectItem>
                    <SelectItem value="Mountain">Mountain</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="averageCost">Average Cost</Label>
                <Input
                  id="averageCost"
                  name="averageCost"
                  type="number"
                  min="0"
                  defaultValue={destination?.averageCost}
                  placeholder="4200"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Image URL */}
            <div className="space-y-2">
              <Label htmlFor="image">Image URL</Label>
              <Input
                id="image"
                name="image"
                type="url"
                defaultValue={destination?.image}
                placeholder="https://images.unsplash.com/..."
                className={inputClass}
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                defaultValue={destination?.description}
                placeholder="Describe this beautiful destination..."
                rows={4}
                className="min-h-25 resize-none rounded-none border-input bg-muted/60 text-sm focus-visible:ring-1 focus-visible:ring-[#179ec2]"
                required
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => onOpenChange(false)}
                className="h-10 rounded-none border-border bg-background px-5 text-xs font-medium"
              >
                <X className="mr-1.5 h-3.5 w-3.5" />
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-10 rounded-none bg-[#179ec2] px-5 text-xs font-medium text-white hover:bg-[#1389a8] dark:bg-[#19a8ce] dark:hover:bg-[#1593b5]"
              >
                <Save className="mr-1.5 h-3.5 w-3.5" />
                {isSubmitting ? "Saving Changes..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
