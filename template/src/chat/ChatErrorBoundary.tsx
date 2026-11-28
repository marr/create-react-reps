import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ChatErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // DevTools still records the throw; avoid no-console in the Reps template.
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <div
          className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm"
          role="alert"
        >
          <p className="font-medium text-destructive">Could not render inline UI</p>
          <p className="mt-1 text-muted-foreground">
            The assistant reply is still available above. Reload to try again.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}