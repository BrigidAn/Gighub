import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { ApiError, apiFetch } from "../api/client";
import type { CleanSuggestion, Service, ServiceFormValues } from "../api/types";
import ServiceForm from "../components/ServiceForm";
import { emptyServiceForm, toServiceRequest } from "../utils/serviceForm";

function assistErrorMessage(error: Error) {
  if (error instanceof ApiError && error.status === 429) {
    return "You've used the assistant a lot in the last minute. Please wait a moment and try again.";
  }
  return error.message;
}

function NewServicePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [notes, setNotes] = useState("");
  const [values, setValues] = useState<ServiceFormValues>(emptyServiceForm);
  const [usedAi, setUsedAi] = useState(false);

  const assist = useMutation({
    mutationFn: () =>
      apiFetch<CleanSuggestion>("/api/services/assist", {
        method: "POST",
        body: JSON.stringify({ notes }),
      }),
    onSuccess: (suggestion) => {
      setValues({
        title: suggestion.title,
        description: suggestion.description,
        categoryId: suggestion.categoryId?.toString() ?? "",
        priceFrom: suggestion.priceFrom?.toString() ?? "",
        priceTo: suggestion.priceTo?.toString() ?? "",
      });
      setUsedAi(true);
    },
  });

  const create = useMutation({
    mutationFn: () =>
      apiFetch<Service>("/api/services", {
        method: "POST",
        body: JSON.stringify(toServiceRequest(values)),
      }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      navigate(`/services/${created.id}`);
    },
  });

  function handleAssist(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const hasContent = values.title.trim() !== "" || values.description.trim() !== "";
    if (hasContent && !window.confirm("Replace what you've written with the AI's draft?")) {
      return;
    }
    assist.mutate();
  }

  const missingFields = usedAi && (values.categoryId === "" || values.priceFrom === "");

  return (
    <main className="container page">
      <h1>Create a listing</h1>

      <section className="card stack" aria-labelledby="assist-heading">
        <h2 id="assist-heading">1. Describe your service (optional)</h2>
        <p>
          Write a few rough notes and the AI assistant will draft your listing. You can edit
          everything before publishing.
        </p>
        <form className="form" onSubmit={handleAssist}>
          <label htmlFor="notes">Your notes</label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            minLength={10}
            maxLength={1500}
            rows={4}
            placeholder="e.g. I design logos and brand identities for small businesses, 5 years experience, usually charge R800 to R2500"
            required
          />
          <button type="submit" className="btn" disabled={assist.isPending}>
            {assist.isPending ? "Writing your listing..." : "✨ Write it with AI"}
          </button>
        </form>
        {assist.error && <p role="alert">{assistErrorMessage(assist.error)}</p>}
      </section>

      <section className="card stack" aria-labelledby="form-heading">
        <h2 id="form-heading">2. Review and publish</h2>
        {usedAi && (
          <p role="status">
            Drafted by AI. Check that everything is accurate before publishing.
            {missingFields && " The assistant couldn't decide on everything, so please fill in the empty fields."}
          </p>
        )}
        <ServiceForm
          values={values}
          onChange={setValues}
          onSubmit={() => create.mutate()}
          isSubmitting={create.isPending}
          submitLabel="Publish listing"
          error={create.error}
        />
      </section>
    </main>
  );
}

export default NewServicePage;