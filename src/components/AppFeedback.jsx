import { useEffect, useRef, useState } from "react";
import { FORM_FEEDBACK_EVENT } from "../services/formFeedback";
import "../styles/appFeedback.css";

function AppFeedback() {
  const [feedback, setFeedback] = useState(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const showFeedback = (event) => {
      const { message, type } = event.detail || {};
      if (!message) return;

      window.clearTimeout(timeoutRef.current);
      setFeedback({ message, type: type === "error" ? "error" : "success" });
      timeoutRef.current = window.setTimeout(() => setFeedback(null), 4000);
    };

    window.addEventListener(FORM_FEEDBACK_EVENT, showFeedback);
    return () => {
      window.removeEventListener(FORM_FEEDBACK_EVENT, showFeedback);
      window.clearTimeout(timeoutRef.current);
    };
  }, []);

  if (!feedback) return null;

  return (
    <div
      className={`app-feedback app-feedback-${feedback.type}`}
      role={feedback.type === "error" ? "alert" : "status"}
      aria-live={feedback.type === "error" ? "assertive" : "polite"}
    >
      <span>{feedback.message}</span>
      <button type="button" onClick={() => setFeedback(null)} aria-label="Cerrar aviso">
        ×
      </button>
    </div>
  );
}

export default AppFeedback;
