"use client";
import { Component, type ReactNode } from "react";

interface Props {
  message: string;
  retryLabel: string;
  children: ReactNode;
}

/** Keeps the standings usable when the map fails (SPEC 6). */
export class MapErrorBoundary extends Component<Props, { failed: boolean; attempt: number }> {
  state = { failed: false, attempt: 0 };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div role="alert" data-map-error="" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "var(--s3)", height: "100%", background: "var(--map-water)", fontSize: "var(--fs-body)", color: "var(--ink2)" }}>
          <p style={{ margin: 0 }}>{this.props.message}</p>
          <button
            type="button"
            style={{ minHeight: "var(--touch)", padding: "0 var(--s4)", border: 0, borderRadius: "var(--r-small)", background: "var(--surface)", font: "inherit", fontWeight: "var(--w-semibold)", color: "var(--ink)", cursor: "pointer" }}
            onClick={() => this.setState((s) => ({ failed: false, attempt: s.attempt + 1 }))}
          >
            {this.props.retryLabel}
          </button>
        </div>
      );
    }
    return <div key={this.state.attempt} style={{ height: "100%" }}>{this.props.children}</div>;
  }
}
