"use client";
import "./fonts";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { decideLang, LocaleProvider, useLocale } from "../core/locale";
import { parseUrl } from "../core/url";
import { useView, ViewProvider, type ViewState } from "../core/view";
import { getEmphasis, getFitTarget, getLogoSize, getVisibleTeams, isDivisionFilter } from "../core/visibility";
import type { Lang, MessageKey } from "../data/i18n/messages";
import { getTeam } from "../data/teams";
import { changeFilter, changeLanguage, closeAll, goBack, LANG_PREF, restoreFromUrl, selectTeam, type FlowDeps } from "../flows";
import { FilterBar } from "../features/filter-bar";
import { LanguageSwitch } from "../features/language-switch";
import { SourceNote } from "../features/source-note";
import { StadiumMap } from "../features/stadium-map";
import { DivisionTable, Standings } from "../features/standings";
import { TeamSearch } from "../features/team-search";
import { TeamDetail } from "../features/team-detail";
import { BottomDrawer, DrawerProvider, useDrawer } from "../layout/bottom-drawer";
import { PageLayout } from "../layout/page-layout";
import { SidePanel } from "../layout/side-panel";
import { useLayoutMode } from "../shared/device/useLayoutMode";
import { readPref } from "../shared/storage/storage";
import { cssVariables, size } from "../shared/tokens/tokens";
import { MapErrorBoundary } from "./MapErrorBoundary";

export interface NflStadiumMapProps {
  /** Prefix for URL parameters when embedded in another site, e.g. "map-". */
  urlPrefix?: string;
}

interface Boot {
  view: ViewState;
  lang: Lang;
}

const rootStyle = { ...cssVariables, height: "100%", width: "100%" } as CSSProperties;

/** A1: the whole module. Drop it into any page: <NflStadiumMap urlPrefix="map-" />. */
export function NflStadiumMap({ urlPrefix = "" }: NflStadiumMapProps) {
  // URL, storage and browser language exist only in the browser, so wait for mount.
  const [boot, setBoot] = useState<Boot | null>(null);
  useEffect(() => {
    const { view, lang } = parseUrl(window.location.search, urlPrefix);
    setBoot({ view, lang: decideLang(lang, readPref(LANG_PREF), navigator.languages ?? [navigator.language]) });
  }, [urlPrefix]);

  return (
    <div style={rootStyle} data-nfl-stadium-map="">
      {boot && (
        <LocaleProvider initial={boot.lang}>
          <ViewProvider initial={boot.view}>
            <DrawerProvider>
              <MapApp prefix={urlPrefix} />
            </DrawerProvider>
          </ViewProvider>
        </LocaleProvider>
      )}
    </div>
  );
}

function MapApp({ prefix }: { prefix: string }) {
  const { state, restore } = useView();
  const { lang, setLang, t } = useLocale();
  const drawer = useDrawer();
  const mode = useLayoutMode();
  // Team to bring into view when it was picked from the list or the search (not from the map).
  const [focus, setFocus] = useState<{ abbr: string; n: number } | null>(null);

  const deps: FlowDeps = useMemo(() => ({ state, restore, lang, prefix }), [state, restore, lang, prefix]);

  const onMapTeamClick = useCallback(
    (abbr: string) => selectTeam(deps, abbr, () => drawer.setOpen(true)),
    [deps, drawer],
  );
  const onListTeamClick = useCallback(
    (abbr: string) => {
      setFocus((f) => ({ abbr, n: (f?.n ?? 0) + 1 }));
      selectTeam(deps, abbr, () => drawer.setOpen(true));
    },
    [deps, drawer],
  );
  const onSearchSelect = useCallback(
    (abbr: string) => {
      const team = getTeam(abbr);
      if (team && !getVisibleTeams(deps.state.filter).some((v) => v.abbr === team.abbr)) {
        // A team outside the current filter: show it among all teams.
        changeFilter(deps, "all");
      }
      onListTeamClick(abbr);
    },
    [deps, onListTeamClick],
  );

  // Esc equals the close button (SPEC R13).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && deps.state.team) closeAll(deps);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deps]);

  // Browser back / forward (SPEC 5).
  useEffect(() => {
    const onPop = () => restoreFromUrl(deps, window.location.search, setLang);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [deps, setLang]);

  if (!mode) return null;

  const team = getTeam(state.team);
  const previous = getTeam(state.trail[state.trail.length - 1]);
  const listLabel = isDivisionFilter(state.filter)
    ? t(`division.${state.filter}` as MessageKey)
    : t(`filter.${state.filter}` as MessageKey);
  const backLabel = previous ? t(`team.${previous.abbr}` as MessageKey) : listLabel;

  const panelContent = team ? (
    <TeamDetail
      key={team.abbr}
      team={team}
      backLabel={backLabel}
      onBack={() => goBack(deps)}
      onClose={() => closeAll(deps)}
      standings={<DivisionTable division={team.division} highlight={team.abbr} onTeamClick={onListTeamClick} />}
    />
  ) : (
    <Standings
      filter={state.filter}
      onTeamClick={onListTeamClick}
      onDivisionClick={(d) => changeFilter(deps, d)}
    />
  );

  const panelLabel = team ? t(`team.${team.abbr}` as MessageKey) : listLabel;
  const contentKey = `${state.filter}:${state.team ?? ""}`;

  const panel =
    mode === "desktop" ? (
      <SidePanel label={panelLabel} contentKey={contentKey}>
        {panelContent}
        <SourceNote />
      </SidePanel>
    ) : (
      <BottomDrawer
        label={panelLabel}
        expandLabel={t("drawer.expand")}
        collapseLabel={t("drawer.collapse")}
        contentKey={contentKey}
      >
        {panelContent}
        <SourceNote />
      </BottomDrawer>
    );

  const focusTeam = focus && focus.abbr === state.team ? getTeam(focus.abbr) : null;

  return (
    <div lang={lang === "zh" ? "zh-Hant" : "en"} style={{ height: "100%" }}>
      <PageLayout
        mode={mode}
        brand={t("app.title")}
        search={<TeamSearch onSelect={onSearchSelect} />}
        filters={<FilterBar filter={state.filter} onChange={(f) => changeFilter(deps, f)} />}
        language={<LanguageSwitch onChange={(l) => changeLanguage(deps, l, setLang)} />}
        map={
          <MapErrorBoundary message={t("map.error")} retryLabel={t("map.retry")}>
            <StadiumMap
              teams={getVisibleTeams(state.filter)}
              fitTarget={getFitTarget(state.filter)}
              fitKey={`${state.filter}:${mode}`}
              logoSize={getLogoSize(state.filter, mode)}
              emphasis={(abbr) => getEmphasis(abbr, state.team)}
              onTeamClick={onMapTeamClick}
              onBackgroundClick={() => (state.team ? closeAll(deps) : drawer.setOpen(false))}
              focus={focusTeam}
              focusKey={focus?.n ?? 0}
              showLabels={isDivisionFilter(state.filter)}
              insets={{
                top: mode === "mobile" ? size.overlayMobile : size.overlayDesktop,
                bottom: mode === "mobile" ? size.drawerPeek : 0,
                bottomRatio: mode === "mobile" && drawer.open ? size.drawerOpenRatio : 0,
              }}
            />
          </MapErrorBoundary>
        }
        panel={panel}
      />
    </div>
  );
}
