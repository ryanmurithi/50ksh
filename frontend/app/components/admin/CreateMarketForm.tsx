"use client";

import { useState } from "react";
import { api } from "@/app/lib/api";

const CATEGORIES = ["Politics", "Sports", "Entertainment", "Economy", "Tech", "Other"];

interface CreateMarketFormProps {
  onCreated: () => void;
}

export function CreateMarketForm({ onCreated }: CreateMarketFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [closeDate, setCloseDate] = useState("");
  const [resolutionSource, setResolutionSource] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/api/markets", {
        title,
        description,
        category,
        closeDate: new Date(closeDate).toISOString(),
        resolutionSource,
      });
      if (res.ok) {
        setTitle("");
        setDescription("");
        setCloseDate("");
        setResolutionSource("");
        onCreated();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error?.message ?? "Failed to create market");
      }
    } finally {
      setLoading(false);
    }
  }

  const minDate = new Date().toISOString().slice(0, 16);

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-card p-4">
      <h2 className="font-semibold">Create market</h2>
      {error && <p className="text-sm text-no">{error}</p>}
      <div>
        <label className="block text-sm font-medium text-muted-foreground">Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-muted-foreground">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          rows={3}
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-muted-foreground">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-muted-foreground">Close date</label>
        <input
          type="datetime-local"
          value={closeDate}
          onChange={(e) => setCloseDate(e.target.value)}
          min={minDate}
          required
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-muted-foreground">Resolution source</label>
        <input
          type="text"
          value={resolutionSource}
          onChange={(e) => setResolutionSource(e.target.value)}
          placeholder="e.g. IEBC Official Results"
          required
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {loading ? "Creating…" : "Create market"}
      </button>
    </form>
  );
}
