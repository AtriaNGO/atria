import { useState } from "react";
import { Button } from "@atria/ui";
import { t } from "@atria/i18n";

/** Usunięcie w dwóch krokach: pierwszy klik pyta o nazwę usuwanego elementu, drugi usuwa. Fokus zostaje w tym samym miejscu. */
export function ConfirmRemove({ label, name, onConfirm }: { label: string; name: string; onConfirm: () => void | Promise<void> }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button variant="line" aria-label={`${label}: ${name}`} onClick={() => setAsking(true)}>{label}</Button>;
  return (
    <span role="group" aria-label={t.common.confirmRemove(name)} style={{ display: "inline-flex", gap: 8, flexWrap: "wrap" }}>
      <Button variant="dark" autoFocus onClick={() => void onConfirm()}>{t.common.confirmRemove(name)}</Button>
      <Button variant="line" onClick={() => setAsking(false)}>{t.common.keep}</Button>
    </span>
  );
}
