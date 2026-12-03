import {
  useEffect,
  useState,
} from "react";

import {
  Package,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  LoaderCircle,
  LogOut,
} from "lucide-react";

import api, {
  getApiError,
} from "../../services/api";

import {
  ACCESS_ENABLED,
  getDemoToken,
  setDemoToken,
  lockWorkspace,
} from "../../utils/demoAccess";

import "../../styles/access.css";

export default function DemoAccessGate({
  children,
}) {
  const [authorised, setAuthorised] =
    useState(!ACCESS_ENABLED);

  const [checking, setChecking] =
    useState(
      ACCESS_ENABLED &&
      Boolean(getDemoToken())
    );

  const [token, setToken] =
    useState("");

  const [visible, setVisible] =
    useState(false);

  const [error, setError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  useEffect(() => {
    function handleLock() {
      setAuthorised(false);
      setChecking(false);
      setToken("");
      setError("");
    }

    window.addEventListener(
      "parcelflow:access-locked",
      handleLock
    );

    return () => {
      window.removeEventListener(
        "parcelflow:access-locked",
        handleLock
      );
    };
  }, []);

  useEffect(() => {
    if (!ACCESS_ENABLED) {
      return;
    }

    const existing = getDemoToken();

    if (!existing) {
      return;
    }

    const controller =
      new AbortController();

    async function verifySession() {
      try {
        await api.post(
          "/access/verify",
          { token: existing },
          {
            signal: controller.signal,
          }
        );

        if (!controller.signal.aborted) {
          setAuthorised(true);
        }
      } catch {
        if (!controller.signal.aborted) {
          lockWorkspace();
        }
      } finally {
        if (!controller.signal.aborted) {
          setChecking(false);
        }
      }
    }

    verifySession();

    return () => {
      controller.abort();
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    if (!token.trim()) {
      setError(
        "Enter your demonstration access key."
      );

      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await api.post(
        "/access/verify",
        {
          token: token.trim(),
        }
      );

      if (!response.data.success) {
        throw new Error(
          "Access could not be verified."
        );
      }

      setDemoToken(token.trim());
      setToken("");
      setAuthorised(true);
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          "Unable to verify access."
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <div className="demo-access-page">
        <div className="demo-access-card">
          <LoaderCircle
            size={32}
            className="rotate-animation"
          />

          <h2>Verifying workspace access...</h2>
        </div>
      </div>
    );
  }

  if (authorised) {
    return (
      <>
        {children}

        {ACCESS_ENABLED && (
          <button
            type="button"
            className="workspace-lock-button"
            onClick={lockWorkspace}
            title="Lock workspace"
            aria-label="Lock workspace"
          >
            <LogOut size={18} />
          </button>
        )}
      </>
    );
  }

  return (
    <div className="demo-access-page">
      <section className="demo-access-card">
        <div className="demo-access-brand">
          <div className="demo-access-logo">
            <Package size={34} />
          </div>

          <h1>ParcelFlow</h1>

          <p>
            Intelligent courier and parcel
            management system
          </p>
        </div>

        <div className="demo-access-intro">
          <h2>Welcome to ParcelFlow</h2>

          <p>
            Enter your demonstration access
            key to explore the workspace.
          </p>
        </div>

        <form
          className="demo-access-form"
          onSubmit={handleSubmit}
        >
          <label htmlFor="demo-access-key">
            Demonstration access key
          </label>

          <div className="demo-access-input">
            <LockKeyhole size={19} />

            <input
              id="demo-access-key"
              type={visible ? "text" : "password"}
              value={token}
              onChange={(event) => {
                setToken(event.target.value);
                setError("");
              }}
              autoComplete="off"
              spellCheck={false}
              maxLength={512}
              disabled={submitting}
              placeholder="Enter access key"
              required
            />

            <button
              type="button"
              onClick={() =>
                setVisible((value) => !value)
              }
              aria-label={
                visible
                  ? "Hide access key"
                  : "Show access key"
              }
            >
              {visible ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          {error && (
            <p
              className="demo-access-error"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="demo-access-submit"
            disabled={submitting}
          >
            {submitting ? (
              <LoaderCircle
                size={19}
                className="rotate-animation"
              />
            ) : (
              <ArrowRight size={19} />
            )}

            {submitting
              ? "Verifying..."
              : "Access workspace"}
          </button>
        </form>

        <div className="demo-access-footer">
          <ShieldCheck size={17} />

          <span>
            Protected academic demonstration
          </span>
        </div>
      </section>
    </div>
  );
}