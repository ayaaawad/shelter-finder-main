type ErrorDetails = {
  fieldErrors?: Record<string, string[] | undefined>;
  formErrors?: string[];
};

type ErrorPayload = {
  error?: string;
  details?: ErrorDetails;
};

function firstValidationMessage(details?: ErrorDetails) {
  if (!details) {
    return "";
  }

  if (Array.isArray(details.formErrors) && details.formErrors.length > 0) {
    return details.formErrors[0] || "";
  }

  if (!details.fieldErrors) {
    return "";
  }

  for (const fieldName of Object.keys(details.fieldErrors)) {
    const messages = details.fieldErrors[fieldName];

    if (Array.isArray(messages) && messages.length > 0) {
      return messages[0] || "";
    }
  }

  return "";
}

export function getApiErrorMessage(data: unknown, fallback: string) {
  if (!data || typeof data !== "object") {
    return fallback;
  }

  const payload = data as ErrorPayload;
  const base = payload.error?.trim() || fallback;
  const validationMessage = firstValidationMessage(payload.details);

  if (!validationMessage || validationMessage === base) {
    return base;
  }

  return `${base}: ${validationMessage}`;
}
