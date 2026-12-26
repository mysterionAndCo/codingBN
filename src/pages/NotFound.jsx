import { Link } from "react-router";
import useTitle from "../hooks/useTitle.js";

export default function NotFoundPage() {
  useTitle("Page not found");

  return (
    <div className="container">
      <div className="empty-state">
        <p className="notfound-code">404</p>
        <h1>This page ran away</h1>
        <p>
          We couldn't find that page. It might have been moved or the link is
          wrong.
        </p>
        <Link className="btn" to="/">
          Back to the field guide
        </Link>
      </div>
    </div>
  );
}
