"use client";

/**
 * ErrorBoundary
 *
 * React error boundary that catches render errors and displays a fallback UI.
 * Prevents blank screens by catching unhandled errors in child components.
 *
 * RC1 Sprint C — Error Handling
 */
import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.warn("ErrorBoundary caught:", error.message, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      // Allow custom fallback via props
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div style={{
          minHeight: this.props.fullPage ? "100vh" : "300px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f5f6fa",
          fontFamily: "'Sarabun','Noto Sans Thai',sans-serif",
          padding: 20,
        }}>
          <div style={{
            background: "white",
            borderRadius: 12,
            padding: "32px 24px",
            maxWidth: 400,
            width: "100%",
            textAlign: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>⚠️</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "#dc2626", margin: "0 0 8px 0" }}>
              เกิดข้อผิดพลาด
            </h3>
            <p style={{ fontSize: 14, color: "#6b7280", margin: "0 0 20px 0", lineHeight: 1.5 }}>
              {this.state.error?.message || "ไม่สามารถแสดงเนื้อหาได้ กรุณาลองอีกครั้ง"}
            </p>
            <button
              onClick={this.handleRetry}
              aria-label="ลองอีกครั้ง"
              style={{
                padding: "10px 24px",
                background: "#1a1a2e",
                color: "white",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 14,
                fontFamily: "inherit",
                fontWeight: 600,
              }}
            >
              🔄 ลองอีกครั้ง
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}