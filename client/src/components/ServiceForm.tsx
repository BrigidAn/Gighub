import { type FormEvent } from "react";
import type { ServiceFormValues } from "../api/types";
import { useCategories } from "../api/useCategories";
import ErrorAlert from "./ErrorAlert";
import styles from "../components/ServiceForm.module.css";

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
    <form className="form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          value={values.title}
          onChange={(e) => update("title", e.target.value)}
          maxLength={120}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          value={values.description}
          onChange={(e) => update("description", e.target.value)}
          maxLength={2000}
          rows={8}
          required
        />
        <small className="hint">{values.description.length} / 2000</small>
      </div>

      <label htmlFor="categoryId">CatPegory</label>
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

      <fieldset className={styles.priceRow}>
        <legend>Price range (ZAR)</legend>
        <div className="field">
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
        </div>
        <div className="field">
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
        </div>
      </fieldset>

      <ErrorAlert error={error} />

      <button type="submit" className="btn" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

export default ServiceForm;
