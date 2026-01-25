import { useEffect, useState, useRef } from "react";
import { GeoJSON, useMap } from "react-leaflet";
import LoadingOverlay from "./components/LoadingOverlay/LoadingOverlay";
import LayerToolbar from "./components/LayerToolbar/LayerToolbar";
import Legend from "./components/Legend/Legend";
import { LayerStyleControls } from "./components/LayerStyleControls/LayerStyleControls";
import L from "leaflet";


type MilitaryType =
  | "barracks"
  | "naval_base"
  | "airfield"
  | "training_area"
  | "range"
  | "office"
  | "danger_area"
  | "shelter"
  | "bunker";

type GeoJSONData = GeoJSON.FeatureCollection;

const MILITARY_TYPES: MilitaryType[] = [
  "barracks",
  "naval_base",
  "airfield",
  "training_area",
  "range",
  "office",
  "danger_area",
  "shelter",
  "bunker",
];


const MILITARY_LABELS: Record<MilitaryType, string> = {
  barracks: "Koszary",
  naval_base: "Baza morska",
  airfield: "Lotnisko wojskowe",
  training_area: "Poligon",
  range: "Strzelnica",
  office: "Biuro",
  danger_area: "Strefa niebezpieczna",
  shelter: "Schron",
  bunker: "Bunkier",
};


export default function MilitaryOSMLayer() {
  const [militaryType, setMilitaryType] =
    useState<MilitaryType>("barracks");

  const [data, setData] = useState<GeoJSONData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const [color, setColor] = useState("#ff0000");
  const [weight, setWeight] = useState(6);
  const [opacity, setOpacity] = useState(1);

  const [showAll, setShowAll] = useState(false);
  const [allData, setAllData] =
    useState<Partial<Record<MilitaryType, GeoJSONData>>>({});

  const layerRef = useRef<L.GeoJSON | null>(null);
  const map = useMap();


  const fetchData = async (type: MilitaryType) => {
    setLoading(true);
    setData(null);


    const url = `/data/${type}.json`;

    try {
      const result = await fetch(url);
      
      if (!result.ok) {
        console.error("Nie znaleziono pliku.", url);
        return;
      }

      const geojson = await result.json();
      setData(geojson)
    } catch (error) {
      console.error("Błąd podczas pobierania danych:", error)
    } finally {
      setLoading(false);
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    setData(null);

    try {
      const entries = await Promise.all(
        MILITARY_TYPES.map(async (t) => {
          const url = `/data/${t}.json`;
          const res = await fetch(url);
          if (!res.ok) throw new Error(`Nie znaleziono pliku: ${url}`);
          const gj = (await res.json()) as GeoJSONData;
          return [t, gj] as const;
        })
      );

      const merged: Partial<Record<MilitaryType, GeoJSONData>> = {};
      for (const [t, gj] of entries) merged[t] = gj;
      setAllData(merged);
    } catch (e) {
      console.error("Błąd podczas pobierania wszystkich warstw:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (showAll) return;
    fetchData(militaryType);
  }, [militaryType, showAll]);

  useEffect(() => {
  if (showAll) return;
  if (!data || !layerRef.current) return;

  const bounds = layerRef.current.getBounds();
  if (bounds.isValid()) {
    map.fitBounds(bounds, { animate: true });
  }
  }, [data, map, showAll]);

  useEffect(() => {
    if (!showAll) return;
    if (Object.keys(allData).length === 0) return;

    const group = L.featureGroup(
      MILITARY_TYPES
        .map((t) => allData[t])
        .filter(Boolean)
        .map((d) => L.geoJSON(d as GeoJSONData))
    );

    const bounds = group.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { animate: true });
    }
  }, [showAll, allData, map]);

  const count = showAll
    ? MILITARY_TYPES.reduce((sum, t) => sum + (allData[t]?.features?.length ?? 0), 0)
    : (data?.features?.length ?? 0);

  const label = showAll ? "Wszystkie" : MILITARY_LABELS[militaryType];


  return (
    <>
      {loading && (
        <LoadingOverlay text={`Ładowanie: ${MILITARY_LABELS[militaryType]}`} />
      )}

      <LayerToolbar
        title="Typ obiektu wojskowego:"
        types={MILITARY_TYPES}
        labels={MILITARY_LABELS}
        selected={militaryType}
        onSelect={(t) => {
          setShowAll(false);
          setMilitaryType(t);
        }}
        extraButton={
          <button
            type="button"
            className={
              showAll
                ? "layerToolbar__btn layerToolbar__btn--active"
                : "layerToolbar__btn"
            }
            onClick={() => {
              setShowAll(true);
              if (Object.keys(allData).length === 0) fetchAllData();
            }}
          >
            Pokaż wszystkie
          </button>
        }
      />

      <Legend typeLabel={label} count={count} />

      <LayerStyleControls
        color={color}
        weight={weight}
        opacity={opacity}
        onColorChange={setColor}
        onWeightChange={setWeight}
        onOpacityChange={setOpacity}
      />

        {!showAll && data && (
          <GeoJSON
            key={militaryType}
            data={data}
            ref={layerRef}
            pointToLayer={(_feature, latlng) =>
              L.circleMarker(latlng, {
                radius: 6,
                color,
                weight,
                opacity,
                fillColor: color,
                fillOpacity: Math.min(1, opacity),
              })
            }
            style={() => ({
              color,
              weight,
              opacity,
              fillColor: color,
              fillOpacity: 0.45,
            })}
          />
        )}

          {showAll &&
            MILITARY_TYPES.map((t) => {
              const d = allData[t];
              if (!d) return null;

              return (
                <GeoJSON
                  key={`all-${t}`}
                  data={d}
                  pointToLayer={(_feature, latlng) =>
                    L.circleMarker(latlng, {
                      radius: 6,
                      color,
                      weight,
                      opacity,
                      fillColor: color,
                      fillOpacity: Math.min(1, opacity),
                    })
                  }
                  style={() => ({
                    color,
                    weight,
                    opacity,
                    fillColor: color,
                    fillOpacity: 0.45,
                  })}
                />
              );
            })}
    </>
  );
}
