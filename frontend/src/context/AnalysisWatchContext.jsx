import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "./LanguageContext.jsx";
import { useToast } from "./ToastContext.jsx";
import { api } from "../lib/api.js";
import { pickLine } from "../lib/toastCopy.js";

// App-wide analysis watcher (EDITS.md batch 2, "auto-show result and
// notification badge when ready"). Analysis used to only know what it
// fetched on mount, so a card generated while the user was elsewhere stayed
// on "Reading this one now" (or hid a failure) until they manually came
// back. This polls a tiny status feed (/api/analysis/status) only while
// something is actually generating, and:
//   - bumps `version` on every settle, which Analysis.jsx watches to reload
//     itself in place, so the result simply appears;
//   - on success while the user is elsewhere, lights a dot on the Analysis
//     nav item (persisted, so it survives a reload) plus a gentle toast;
//   - on failure, toasts right away wherever the user is.
// Ids being watched are persisted too: leaving mid-generation (closing the
// tab, a reload) and coming back still catches the transition.
const AnalysisWatchContext = createContext(null);

const WATCHED_KEY = "innerverse.analysisWatched";
const UNSEEN_KEY = "innerverse.analysisUnseen";
const POLL_MS = 4000;

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Best effort, the watcher still works for this session without storage.
  }
}

function isInFlight(status) {
  return status === "pending" || status === "processing";
}

export function AnalysisWatchProvider({ children }) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();
  const onAnalysisPage = location.pathname === "/analysis";

  const [version, setVersion] = useState(0);
  const [hasUnseen, setHasUnseen] = useState(() => readJson(UNSEEN_KEY, false) === true);
  const [inFlight, setInFlight] = useState(false);
  const watchedRef = useRef(new Set(readJson(WATCHED_KEY, [])));
  const onAnalysisPageRef = useRef(onAnalysisPage);
  const tRef = useRef(t);
  useEffect(() => {
    onAnalysisPageRef.current = onAnalysisPage;
    tRef.current = t;
  }, [onAnalysisPage, t]);

  const markUnseen = useCallback((value) => {
    setHasUnseen(value);
    writeJson(UNSEEN_KEY, value);
  }, []);

  const check = useCallback(async () => {
    let data;
    try {
      data = await api.get("/api/analysis/status");
    } catch {
      return;
    }
    const watched = watchedRef.current;
    let readyCount = 0;
    let failedCount = 0;
    let anyInFlight = false;

    for (const { id, status } of data.entries || []) {
      if (isInFlight(status)) {
        anyInFlight = true;
        watched.add(id);
      } else if (watched.has(id)) {
        watched.delete(id);
        if (status === "ready") readyCount++;
        if (status === "failed") failedCount++;
      }
    }
    // Anything watched that fell out of the feed entirely (skipped by the
    // daily cap, dismissed, older than a day) just stops being watched.
    const inFeed = new Set((data.entries || []).map((e) => e.id));
    for (const id of [...watched]) if (!inFeed.has(id)) watched.delete(id);
    writeJson(WATCHED_KEY, [...watched]);
    setInFlight(anyInFlight);

    if (readyCount || failedCount) {
      setVersion((v) => v + 1);
      const copy = tRef.current.toasts;
      if (failedCount) showToast(pickLine(copy.analysisFailed), "error");
      if (readyCount && !onAnalysisPageRef.current) {
        markUnseen(true);
        showToast(pickLine(copy.analysisReady), "success");
      }
    }
  }, [markUnseen, showToast]);

  // Initial check (catches anything that settled while the app was closed),
  // plus a re-check whenever the tab comes back into view.
  useEffect(() => {
    check();
    function onVisible() {
      if (document.visibilityState === "visible") check();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [check]);

  // A new entry was just saved (api.js fires this after POST /api/entries):
  // start watching straight away instead of waiting for the next settle.
  useEffect(() => {
    function onSaved() {
      check();
    }
    window.addEventListener("innerverse:entry-saved", onSaved);
    return () => window.removeEventListener("innerverse:entry-saved", onSaved);
  }, [check]);

  // Polls only while something is generating, never idles in the background.
  useEffect(() => {
    if (!inFlight) return undefined;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") check();
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [inFlight, check]);

  // Seeing the Analysis page is what clears the dot.
  useEffect(() => {
    if (onAnalysisPage && hasUnseen) markUnseen(false);
  }, [onAnalysisPage, hasUnseen, markUnseen]);

  return (
    <AnalysisWatchContext.Provider value={{ version, hasUnseen, inFlight, refresh: check }}>
      {children}
    </AnalysisWatchContext.Provider>
  );
}

export function useAnalysisWatch() {
  return useContext(AnalysisWatchContext) || { version: 0, hasUnseen: false, inFlight: false, refresh: () => {} };
}
