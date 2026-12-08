import type { ComponentProps } from "react";
import { Wizard } from "@atria/ui";
import { t } from "@atria/i18n";

/** Okno z krokami z polskimi tekstami; wszystkie formularze dodawania korzystają z tego samego wzorca. */
export function AppWizard(props: Omit<ComponentProps<typeof Wizard>, "texts">) {
  return <Wizard {...props} texts={t.wizard} />;
}
