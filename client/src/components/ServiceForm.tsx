import { type FormEvent } from "react";
import type { ServiceFormValues } from "../api/types";
import { useCategories } from "../api/useCategories";
import ErrorAlert from "./ErrorAlert";

type ServiceFormProps = {
  values: ServiceFormValues;
  onChange: (values: ServiceFormValues) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  submitLabel: string;
  error: unknown;
};

function ServiceForm({
  values,
  onChange,
  onSubmit,
  isSubmitting,
  submitLabel,
  error,
}: ServiceFormProps) {
  const { data: categories = [] } = useCategories();

  function update(field: keyof ServiceFormValues, value: string) {
    onChange({ ...values, [field]: value });
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="title">Title</label>
      <input
        id="title"
        value={values.title}
        onChange={(e) => update("title", e.target.value)}
        maxLength={120}
        required
      />

      <label htmlFor="description">Description</label>
      <textarea
        id="description"
        value={values.description}
        onChange={(e) => update("description", e.target.value)}
        maxLength={2000}
        rows={8}
        required
      />
      <small>{values.description.length} / 2000</small>

      <label htmlFor="categoryId">Category</label>
      <select
        id="categoryId"
        value={values.categoryId}
        onChange={(e) => update("categoryId", e.target.value)}
        required
      >
        <option value="">Choose a category</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <fieldset>
        <legend>Price range (ZAR)</legend>
        <label htmlFor="priceFrom">From</label>
        <input
          id="priceFrom"
          type="number"
          min={0}
          step={50}
          value={values.priceFrom}
          onChange={(e) => update("priceFrom", e.target.value)}
          required
        />
        <label htmlFor="priceTo">To</label>
        <input
          id="priceTo"
          type="number"
          min={0}
          step={50}
          value={values.priceTo}
          onChange={(e) => update("priceTo", e.target.value)}
          required
        />
      </fieldset>

      <ErrorAlert error={error} />

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

export default ServiceForm;