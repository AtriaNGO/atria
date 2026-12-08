import { useState } from "react";
import { ConfirmDialog } from "@atria/ui";
import { t } from "@atria/i18n";

/** Potwierdzenie przed usunięciem: `ask(nazwa, działanie)` otwiera okno, `dialog` trzeba wyrenderować na stronie. */
export function useConfirm() {
  const [pending, setPending] = useState<{ name: string; run: () => unknown } | null>(null);
  return {
    ask: (name: string, run: () => unknown) => setPending({ name, run }),
    dialog: pending && (
      <ConfirmDialog title={t.edit.deleteItemTitle} text={t.edit.deleteItemText(pending.name)} confirmLabel={t.edit.deleteConfirm} cancelLabel={t.form.cancel}
        onClose={() => setPending(null)} onConfirm={async () => { await pending.run(); }} />
    ),
  };
}
