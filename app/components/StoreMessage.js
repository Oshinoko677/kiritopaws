import { PawPrint } from "lucide-react";
import Reveal from "./Reveal";

// Centered panel for empty, signed-out and error states
export default function StoreMessage({ Icon = PawPrint, title, children, actions }) {
  return (
    <main className="store-shell store-directory store-narrow">
      <Reveal className="store-panel store-message">
        <span className="store-message-icon"><Icon size={26} aria-hidden="true" /></span>
        <h1 className="store-panel-title">{title}</h1>
        {children && <p>{children}</p>}
        {actions && <div className="store-message-actions">{actions}</div>}
      </Reveal>
    </main>
  );
}
