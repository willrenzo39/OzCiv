// Holds an error in the Receipts drawer to the drawer (review of 5.2a): a check on the site files
// failing while it opens closes it and leaves the map as it was, instead of taking the whole page
// down. Its code failing to load (offline, or an old page after a redeploy) is the map page's to
// handle, so the next press asks again (5.3b, ruling 3).
import { Component, type ReactNode } from "react";

export class ReceiptsGuard extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
