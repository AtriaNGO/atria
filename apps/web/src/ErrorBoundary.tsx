import { Component, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button, EmptyState } from "@atria/ui";
import { t } from "@atria/i18n";

/** Łapie błąd wyświetlania jednej strony, żeby reszta aplikacji i dane zostały nietknięte. */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidUpdate(prev: { resetKey: string }) { if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false }); }
  render() {
    if (!this.state.failed) return this.props.children;
    return <EmptyState level={1} alert title={t.errors.title} text={t.errors.text} action={<><Button variant="accent" onClick={() => this.setState({ failed: false })}>{t.errors.retry}</Button> <Link to="/">{t.errors.home}</Link></>} />;
  }
}

export function NotFound() {
  return <EmptyState level={1} title={t.errors.notFoundTitle} text={t.errors.notFoundText} action={<Link to="/">{t.errors.home}</Link>} />;
}
