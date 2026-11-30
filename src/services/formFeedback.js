export const FORM_FEEDBACK_EVENT = "rentstyle:form-feedback";

export function showFormFeedback(message, type = "success") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(FORM_FEEDBACK_EVENT, {
    detail: { message, type },
  }));
}
