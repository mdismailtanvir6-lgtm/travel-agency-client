const LOCAL_URL = "http://localhost:5000/destinations";
const PROD_URL = "https://travel-agency-server-iota.vercel.app/destinations";
const API_URL = process.env.NODE_ENV === "production" ? PROD_URL : LOCAL_URL;

// ======== stream all destinations ========
export async function getDestinations(onDestination, signal) {
  try {
    const response = await fetch(`${API_URL}/stream`, {
      cache: "no-store",
      signal,
      headers: {
        Accept: "application/x-ndjson",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch destinations: ${response.status}`);
    }

    if (!response.body) {
      throw new Error("Streaming is not supported.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = [];
    const destinations = [];

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      const chunk = decoder.decode(value, {
        stream: true,
      });

      const lines = (buffer.join("") + chunk).split("\n");

      buffer = [lines.pop() || ""];

      for (const line of lines) {
        if (!line.trim()) continue;

        const destination = JSON.parse(line);

        destinations.push(destination);

        // Send each destination immediately
        await onDestination?.(destination);
      }
    }

    // Process remaining buffered data
    const remaining = buffer.join("").trim();

    if (remaining) {
      const destination = JSON.parse(remaining);

      destinations.push(destination);
      onDestination?.(destination);
    }

    return destinations;
  } catch (error) {
    if (
      error?.digest === "HANGING_PROMISE_REJECTION" ||
      error?.digest === "DYNAMIC_SERVER_USAGE"
    ) {
      throw error;
    }

    console.error("Destination streaming error:", error);

    return [];
  }
}

// ======== get destination by slug ========
export async function getDestinationBySlug(slug) {
  try {
    const response = await fetch(`${API_URL}/${slug}`, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch destination: ${response.status}`);
    }

    const result = await response.json();

    return result?.destination ?? result?.data ?? result;
  } catch (error) {
    if (
      error?.digest === "HANGING_PROMISE_REJECTION" ||
      error?.digest === "DYNAMIC_SERVER_USAGE"
    ) {
      throw error;
    }

    console.error(`Destination "${slug}" fetching error:`, error);

    return null;
  }
}

// ======== create a destination package ========
export async function createDestination(formData) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(formData),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok || result?.success === false) {
    throw new Error(
      result?.message || `Failed to create destination: ${response.status}`,
    );
  }

  return result;
}

// ======== update a destination package ========
export async function updateDestination(id, formData) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(formData),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok || result?.success === false) {
    throw new Error(
      result?.message || `Failed to update destination: ${response.status}`,
    );
  }

  return result;
}

// ======== delete a destination package ========
export async function deleteDestination(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok || result?.success === false) {
    throw new Error(
      result?.message || `Failed to delete destination: ${response.status}`,
    );
  }

  return result;
}
