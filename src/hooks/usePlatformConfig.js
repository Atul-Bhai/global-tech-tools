import { useState, useEffect } from "react";
import { publicRequest } from "../services/publicApi";

export function usePlatformConfig(currentRoute = "/") {
  const [languages, setLanguages] = useState([]);
  const [adsConfig, setAdsConfig] = useState({
    adsEnabled: false,
    adsensePublisherId: "",
    adsenseScriptUrl: "",
    placements: [],
  });

  useEffect(() => {
    let active = true;

    publicRequest("/languages")
      .then((res) => {
        if (active && Array.isArray(res?.data)) {
          setLanguages(res.data);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ route: currentRoute || "/" });

    publicRequest(`/ads/config?${params.toString()}`)
      .then((res) => {
        if (active && res?.data) {
          setAdsConfig({
            adsEnabled: Boolean(res.data.adsEnabled),
            adsensePublisherId: res.data.adsensePublisherId || "",
            adsenseScriptUrl: res.data.adsenseScriptUrl || "",
            placements: Array.isArray(res.data.placements) ? res.data.placements : [],
          });
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [currentRoute]);

  const applyLanguageDirection = (langCode) => {
    if (typeof document === "undefined") return;
    const found = languages.find(
      (l) => String(l.code).toLowerCase() === String(langCode).toLowerCase()
    );
    const dir = found?.direction === "rtl" ? "rtl" : "ltr";
    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", langCode || "en");
  };

  return {
    languages,
    adsConfig,
    applyLanguageDirection,
  };
}