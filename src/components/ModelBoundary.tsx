import { Component, type ErrorInfo, type ReactNode } from "react";

interface ModelBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ModelBoundaryState {
  hasError: boolean;
}

export class ModelBoundary extends Component<ModelBoundaryProps, ModelBoundaryState> {
  state: ModelBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ModelBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    console.error("Championship model failed to load:", error);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
