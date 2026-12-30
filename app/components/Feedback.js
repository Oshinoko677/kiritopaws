"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CircleCheck } from "lucide-react";
import Link from "./StoreLink";

const FeedbackContext = createContext(null);

// confirm({ title, text, action, cancel }) resolves to true or false
// toast({ text, href, linkText }) shows a short message
export const useFeedback = () => useContext(FeedbackContext);

export default function Feedback({ children }) {
  const pathname = usePathname();
  const dialog = useRef(null);
  const answer = useRef(null);
  const timer = useRef(null);
  const [question, setQuestion] = useState({});
  const [message, setMessage] = useState(null);

  const confirm = useCallback((next) => {
    answer.current?.(false);
    setQuestion(next);
    dialog.current.returnValue = "";
    if (!dialog.current.open) dialog.current.showModal();
    return new Promise((resolve) => { answer.current = resolve; });
  }, []);

  const toast = useCallback((next) => {
    clearTimeout(timer.current);
    setMessage({ ...next, id: Date.now() });
    timer.current = setTimeout(() => setMessage(null), 4000);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  function settle(event) {
    answer.current?.(event.currentTarget.returnValue === "yes");
    answer.current = null;
  }

  return (
    <FeedbackContext.Provider value={{ confirm, toast }}>
      {children}
      <div role="status" className="store-toast-area">
        {message && (
          <div key={message.id} className="store-toast">
            <CircleCheck size={20} aria-hidden="true" />
            <span>{message.text}</span>
            {message.href && pathname !== message.href && (
              <Link href={message.href} onNavigate={() => setMessage(null)}>{message.linkText}</Link>
            )}
          </div>
        )}
      </div>
      <dialog
        ref={dialog}
        className="store-confirm"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-text"
        onClose={settle}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      >
        <form method="dialog">
          <h2 id="confirm-title" className="store-panel-title">{question.title}</h2>
          <p id="confirm-text" className="store-lede">{question.text}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button className="store-button store-button-outline">{question.cancel || "Cancel"}</button>
            <button value="yes" className="store-button store-button-delete">{question.action}</button>
          </div>
        </form>
      </dialog>
    </FeedbackContext.Provider>
  );
}
