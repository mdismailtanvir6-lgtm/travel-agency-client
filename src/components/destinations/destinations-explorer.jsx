"use client";

import { useEffect, useMemo, useState } from "react";
import { SearchX } from "lucide-react";

import { getDestinations } from "@/lib/destinations";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import {
  getDestinationPrice,
  getDestinationRating,
} from "@/helpers/destination-helpers";

import { DestinationCard } from "./destination-card";

import {
  DestinationsFilterBar,
  PRICE_RANGE_OPTIONS,
} from "./destinations-filter-bar";

// ======== Price range filter ========
function matchesPriceRange(price, range) {
  if (range === "all" || !range) return true;

  const bucket = PRICE_RANGE_OPTIONS.find((option) => option.value === range);

  if (!bucket) return true;

  return price >= bucket.min && price < bucket.max;
}

// ======== Apply filters and sorting ========
function applyFilters(destinations, { category, priceRange, sort }) {
  const filtered = destinations.filter((destination) => {
    const matchesCategory =
      !category || category === "all" || destination.category === category;

    return (
      matchesCategory &&
      matchesPriceRange(getDestinationPrice(destination), priceRange)
    );
  });

  const sorted = [...filtered];

  switch (sort) {
    case "price-asc":
      return sorted.sort(
        (a, b) => getDestinationPrice(a) - getDestinationPrice(b),
      );

    case "price-desc":
      return sorted.sort(
        (a, b) => getDestinationPrice(b) - getDestinationPrice(a),
      );

    case "rating-desc":
      return sorted.sort(
        (a, b) => getDestinationRating(b) - getDestinationRating(a),
      );

    case "name-asc":
      return sorted.sort((a, b) => (a.name || "").localeCompare(b.name || ""));

    default:
      return sorted;
  }
}

// ======== Destinations Explorer ========
export function DestinationsExplorer() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [category, setCategory] = useState(null);
  const [priceRange, setPriceRange] = useState(null);
  const [sort, setSort] = useState(null);

  // ======== Stream destinations ========
  useEffect(() => {
    const controller = new AbortController();

    async function loadDestinations() {
      try {
        setLoading(true);
        setError(null);

        await getDestinations(async (destination) => {
          if (controller.signal.aborted) return;

          // Add one destination at a time
          setDestinations((prev) => [...prev, destination]);

          // Small delay between cards
          await new Promise((resolve) => setTimeout(resolve, 300));
        }, controller.signal);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error(error);
          setError("Failed to load destinations.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDestinations();

    return () => controller.abort();
  }, []);

  // ======== Categories ========
  const categories = useMemo(
    () =>
      [
        ...new Set(
          destinations
            .map((destination) => destination.category)
            .filter(Boolean),
        ),
      ].sort(),
    [destinations],
  );

  // ======== Visible destinations ========
  const visibleDestinations = useMemo(
    () =>
      applyFilters(destinations, {
        category,
        priceRange,
        sort,
      }),
    [destinations, category, priceRange, sort],
  );

  // ======== Active filters ========
  const hasActiveFilters = Boolean(
    (category && category !== "all") ||
    (priceRange && priceRange !== "all") ||
    (sort && sort !== "featured"),
  );

  // ======== Reset filters ========
  function resetFilters() {
    setCategory(null);
    setPriceRange(null);
    setSort(null);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Filter bar */}
      <DestinationsFilterBar
        categories={categories}
        category={category}
        priceRange={priceRange}
        sort={sort}
        onCategoryChange={setCategory}
        onPriceRangeChange={setPriceRange}
        onSortChange={setSort}
      />

      {/* Results count */}
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing {visibleDestinations.length}{" "}
        {visibleDestinations.length === 1 ? "destination" : "destinations"}
        {loading && " · Loading more..."}
      </p>

      {/* Error message */}
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      {/* Empty state */}
      {visibleDestinations.length === 0 && !loading ? (
        <Empty className="border border-border py-16">
          <EmptyMedia variant="icon">
            <SearchX />
          </EmptyMedia>

          <EmptyHeader>
            <EmptyTitle className="text-base">
              {error ? "Unable to load destinations" : "No destinations found"}
            </EmptyTitle>

            <EmptyDescription>
              {error
                ? "Please try again later."
                : "No trips match your current filters. Try widening your search."}
            </EmptyDescription>
          </EmptyHeader>

          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          )}
        </Empty>
      ) : (
        <>
          {/* Destination cards */}
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {visibleDestinations.map((destination, index) => {
              const id =
                destination._id || destination.id || destination.slug || index;

              return (
                <DestinationCard
                  key={id}
                  destination={destination}
                  priority={index < 3}
                />
              );
            })}
          </div>

          {/* Loading indicator */}
          {loading && (
            <div className="flex justify-center py-8">
              <span className="loading loading-spinner loading-md" />
            </div>
          )}
        </>
      )}
    </div>
  );
}
