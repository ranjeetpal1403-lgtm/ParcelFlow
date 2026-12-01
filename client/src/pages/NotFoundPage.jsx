import { Link } from "react-router-dom";

import {
  MapPinOff,
  ArrowLeft,
} from "lucide-react";

import EmptyState from "../components/common/EmptyState";

export default function NotFoundPage() {
  return (
    <section className="surface-card">
      <EmptyState
        icon={MapPinOff}
        title="Page not found"
        description="This route does not exist in the ParcelFlow workspace."
        action={
          <Link
            to="/"
            className="btn btn-primary"
          >
            <ArrowLeft size={17} />
            Return to dashboard
          </Link>
        }
      />
    </section>
  );
}