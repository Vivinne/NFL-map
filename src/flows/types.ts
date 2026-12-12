import type { Lang } from "../data/i18n/messages";
import type { ViewState } from "../core/view";

/** What every flow needs: the current view, a way to replace it, and where the URL lives. */
export interface FlowDeps {
  state: ViewState;
  restore: (state: ViewState) => void;
  lang: Lang;
  /** URL parameter prefix ("" standalone, "map-" when embedded). */
  prefix: string;
}
