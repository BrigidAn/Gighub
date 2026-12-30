import { ApiError } from "../api/client";

function ErrorAlert({ error }: { error: unknown }) {
  if (!error) return null;

  const message = error instanceof Error ? error.message : "Something went wrong.";
  const details =
    error instanceof ApiError ? Object.values(error.fieldErrors ?? {}).flat() : [];

  return (
    <div role="alert">
      <p>{message}</p>
      {details.length > 0 && (
        <ul>
          {details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ErrorAlert;