"use client";
import { ListingForm } from "@/components/listing-form";
import { PageHeader } from "@/components/ui/misc";
export default function CreateListingPage() {
  return (
    <div>
      <PageHeader title="Create listing" description="Add honest photos and details. Your listing will be moderated before it goes live." />
      <ListingForm />
    </div>
  );
}
