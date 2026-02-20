import { Link, useLocation } from "react-router-dom";
import { MessageSquare, UtensilsCrossed, ClipboardList } from "lucide-react";

export function Header() {
  const location = useLocation();

  return (
    <header className="app-header">
      <div className="header-brand">
        <span className="header-logo">La Maison Gourmet</span>
        <span className="header-subtitle">Smart Restaurant Assistant</span>
      </div>
      <nav className="header-nav">
        <Link
          to="/"
          className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
        >
          <MessageSquare size={18} />
          <span>Chat</span>
        </Link>
        <Link
          to="/menu"
          className={`nav-link ${location.pathname === "/menu" ? "active" : ""}`}
        >
          <UtensilsCrossed size={18} />
          <span>Menu</span>
        </Link>
        <Link
          to="/orders"
          className={`nav-link ${location.pathname === "/orders" ? "active" : ""}`}
        >
          <ClipboardList size={18} />
          <span>Orders</span>
        </Link>
      </nav>
    </header>
  );
}
