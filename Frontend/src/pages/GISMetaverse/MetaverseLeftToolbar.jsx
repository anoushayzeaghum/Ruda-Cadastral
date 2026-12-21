import { useCallback, useEffect, useState } from "react";
import {
  Layers,
  Drone,
  Video,
  Filter as FilterIcon,
  Ruler,
  Globe2,
  FileInput,
  Send,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import Filter from "./tools/Filter";
import Basemaps from "./tools/Basemaps";
import LayersPanel from "./tools/Layers";
import DroneImagery from "./tools/DroneImagery";
import DroneVideo from "./tools/DroneVideo";
import TimeLapse from "./tools/TimeLapse";
import ChangeDetection from "./tools/ChangeDetection";
import Import from "./tools/Import";
import Measurement from "./tools/Measurement";
import FlyTo from "./tools/FlyTo";
import {
  getProjectDroneConfig,
  hasProjectDroneImagery,
  normalizeProjectId,
} from "./tools/droneProjectConfig";
import { hasPagePermission } from "../../services/userPermissions";

const tools = [
  { id: "layers", permissionKey: "layers", label: "Layers", icon: Layers },
  { id: "filter", permissionKey: "filter", label: "Filter", icon: FilterIcon },
  {
    id: "droneImagery",
    permissionKey: "drone-analysis",
    label: "Drone Analysis",
    icon: Drone,
  },
  {
    id: "droneVideos",
    permissionKey: "drone-videos",
    label: "Drone Videos",
    icon: Video,
  },
  {
    id: "measurement",
    permissionKey: "measurement",
    label: "Measurement",
    icon: Ruler,
  },
  {
    id: "basemaps",
    permissionKey: "basemaps",
    label: "Basemaps",
    icon: Globe2,
  },
  { id: "flyTo", permissionKey: "fly-to", label: "Fly To", icon: Send },
  { id: "import", permissionKey: "import", label: "Import", icon: FileInput },
];

const TOOL_BUTTON_SIZE = 36;
const TOOL_GAP = 4;

export default function MetaverseLeftToolbar({
  activeTool,
  setActiveTool,
  map,
  filters,
  setFilters,
  layerVisibility,
  setLayerVisibility,
  adminBoundaryVisibility,
  setAdminBoundaryVisibility,
  pageAccess,
  rebuildAllLayers,
}) {
  const navigate = useNavigate();
  const [followEnabled] = useState(false);
  const [expandedTool, setExpandedTool] = useState(null);

  // ── Project-aware drone state ────────────────────────────────────────────
  // Read the same shared state that MetaverseSubHeader updates.
  const selectedProjectId = normalizeProjectId(filters?.projectId);
  const selectedDroneConfig = getProjectDroneConfig(selectedProjectId);
  const droneImageryAvailable = hasProjectDroneImagery(selectedProjectId);
  const canAccessTool = (permissionKey) =>
    pageAccess?.isSuperAdmin === true ||
    hasPagePermission(
      pageAccess?.permissions,
      `gis-metaverse::${permissionKey}`,
    );
  const visibleTools = tools.filter((tool) =>
    canAccessTool(tool.permissionKey),
  );

  // ── Project-aware disabled-state resolver ────────────────────────────────
  // Both Plot Filter and Drone Analysis depend on the project selected in the
  // top MetaverseSubHeader. They stay visible in the toolbar, but remain
  // disabled until their project prerequisite is satisfied.
  const getToolDisabledState = (toolId) => {
    if (toolId === "filter") {
      if (!selectedProjectId) {
        return {
          disabled: true,
          reason: "Select a project from the top filters first.",
        };
      }

      return { disabled: false, reason: "" };
    }

    if (toolId === "droneImagery") {
      if (!selectedProjectId) {
        return { disabled: true, reason: "Select a project first." };
      }

      if (!droneImageryAvailable) {
        return {
          disabled: true,
          reason: "Drone imagery is not available for the selected project.",
        };
      }
    }

    return { disabled: false, reason: "" };
  };

  // ── Auto-close project-dependent panels when selection becomes invalid ───
  useEffect(() => {
    if (activeTool === "filter" && !selectedProjectId) {
      setActiveTool(null);
      return;
    }

    if (
      activeTool === "droneImagery" &&
      (!selectedProjectId || !droneImageryAvailable)
    ) {
      setActiveTool(null);
    }
  }, [activeTool, selectedProjectId, droneImageryAvailable, setActiveTool]);

  // ── Geolocation follow ───────────────────────────────────────────────────
  useEffect(() => {
    if (!followEnabled || !map || !navigator.geolocation) return undefined;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        map.flyTo({
          center: [position.coords.longitude, position.coords.latitude],
          zoom: 16,
          duration: 900,
        });
      },
      (error) => console.error(error),
      { enableHighAccuracy: true },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [followEnabled, map]);

  const activeToolIndex = visibleTools.findIndex(
    (tool) => tool.id === activeTool,
  );

  const handleToolExpandedChange = useCallback((toolId, isExpanded) => {
    setExpandedTool((current) => {
      if (isExpanded) return toolId;
      return current === toolId ? null : current;
    });
  }, []);

  const handleDroneImageryExpandedChange = useCallback(
    (isExpanded) => handleToolExpandedChange("droneImagery", isExpanded),
    [handleToolExpandedChange],
  );

  const handleDroneVideoExpandedChange = useCallback(
    (isExpanded) => handleToolExpandedChange("droneVideos", isExpanded),
    [handleToolExpandedChange],
  );

  const handleTimeLapseExpandedChange = useCallback(
    (isExpanded) => handleToolExpandedChange("timeLapse", isExpanded),
    [handleToolExpandedChange],
  );

  const handleChangeDetectionExpandedChange = useCallback(
    (isExpanded) => handleToolExpandedChange("changeDetection", isExpanded),
    [handleToolExpandedChange],
  );

  useEffect(() => {
    setExpandedTool(null);
  }, [activeTool]);

  const isActiveToolExpanded = expandedTool === activeTool;

  const panelTop =
    activeToolIndex >= 0
      ? 12 + activeToolIndex * (TOOL_BUTTON_SIZE + TOOL_GAP)
      : 12;

  const isLayersOpen =
    activeTool === "layers" && canAccessTool("layers");

  const handleToolClick = (toolId) => {
    const tool = tools.find((item) => item.id === toolId);
    if (!tool || !canAccessTool(tool.permissionKey)) return;

    // Guard disabled tools
    const toolState = getToolDisabledState(toolId);
    if (toolState.disabled) return;

    if (toolId === "threeD") {
      navigate("/society-3d");
      return;
    }

    setActiveTool((previous) => (previous === toolId ? null : toolId));
  };

  return (
    <>
      <div className="absolute left-2 top-3 z-30 flex flex-col gap-1">
        {visibleTools.map((tool) => {
          const Icon = tool.icon;
          const isActive = activeTool === tool.id;
          const toolState = getToolDisabledState(tool.id);

          return (
            <button
              key={tool.id}
              type="button"
              title={toolState.disabled ? toolState.reason : tool.label}
              disabled={toolState.disabled}
              onClick={() => handleToolClick(tool.id)}
              className={`relative flex h-9 w-9 items-center justify-center rounded-md shadow-md transition-all duration-150 ${
                toolState.disabled
                  ? "cursor-not-allowed border border-[#334155] bg-[#111827] text-white/25 opacity-60"
                  : isActive
                    ? "border-2 border-[#1B3A6B] bg-white text-[#1B3A6B]"
                    : "border-[#0f3d2e] bg-[#1f2937] text-white hover:bg-[#0f3d2e]"
              }`}
            >
              <Icon size={20} />
            </button>
          );
        })}
      </div>

      <div
        className="absolute bottom-0 left-0 right-0 z-30 flex-col rounded-md border border-[#13593f] bg-[#06291f] text-white shadow-2xl sm:bottom-auto sm:left-14 sm:w-[300px]"
        style={{
          top: window.innerWidth >= 640 ? `${panelTop}px` : undefined,
          display: isLayersOpen ? "flex" : "none",
        }}
      >
        <PanelHeader title="Layers" onClose={() => setActiveTool(null)} />

        <LayersPanel
          map={map}
          filters={filters}
          layerVisibility={layerVisibility}
          setLayerVisibility={setLayerVisibility}
          adminBoundaryVisibility={adminBoundaryVisibility}
          setAdminBoundaryVisibility={setAdminBoundaryVisibility}
          pageAccess={pageAccess}
        />
      </div>

      {/* Keep Import mounted for the lifetime of the GIS Metaverse page.
          The imported KMZ data and the global print-event listener live inside
          Import.jsx, so unmounting it when the panel closes breaks
          Header -> "Print Imported .KMZ". Hide the panel instead of
          destroying the component. */}
      <div
        className="absolute bottom-0 left-0 right-0 z-30 rounded-md border border-[#13593f] bg-[#06291f] text-white shadow-2xl sm:bottom-auto sm:left-14 sm:w-[320px]"
        style={{
          top:
            window.innerWidth >= 640
              ? `${12 + visibleTools.findIndex((tool) => tool.id === "import") * (TOOL_BUTTON_SIZE + TOOL_GAP)}px`
              : undefined,
          display:
            activeTool === "import" && canAccessTool("import")
              ? "block"
              : "none",
        }}
      >
        <Import
          map={map}
          filters={filters}
          onClose={() => setActiveTool(null)}
        />
      </div>

      {activeTool &&
        activeTool !== "layers" &&
        activeTool !== "import" &&
        visibleTools.some((tool) => tool.id === activeTool) && (
        <div
          className={`absolute bottom-0 left-0 right-0 rounded-md border border-[#13593f] bg-[#06291f] text-white shadow-2xl sm:bottom-auto sm:left-14 ${
            activeTool === "basemaps" ? "sm:w-[440px]" : "sm:w-[320px]"
          } ${isActiveToolExpanded ? "z-[10000]" : "z-30"}`}
          style={{
            // Every tool panel opens vertically in line with its own toolbar icon.
            // Basemaps is positioned above Fly To in the toolbar so its larger
            // 4-column panel still has enough room above the bottom statistics.
            top: window.innerWidth >= 640 ? `${panelTop}px` : undefined,
          }}
        >
          {activeTool === "filter" && (
            <Filter
              filters={filters}
              projectId={selectedProjectId}
              setLayerVisibility={setLayerVisibility}
              onApply={(nextFilters) => {
                setFilters((previous) => ({ ...previous, ...nextFilters }));
                setActiveTool("layers");
              }}
              onClose={() => setActiveTool(null)}
            />
          )}

          {activeTool === "basemaps" && (
            <>
              <PanelHeader
                title="Basemaps"
                onClose={() => setActiveTool(null)}
              />
              <Basemaps map={map} rebuildAllLayers={rebuildAllLayers} />
            </>
          )}

          {activeTool === "droneImagery" && (
            <>
              <PanelHeader
                title="Drone Imagery"
                onClose={() => setActiveTool(null)}
              />
              <DroneImagery
                map={map}
                filters={filters}
                projectConfig={selectedDroneConfig}
                onExpandedChange={handleDroneImageryExpandedChange}
                canAccessTimeLapse={canAccessTool(
                  "drone-analysis::time-lapse",
                )}
                canAccessChangeDetection={canAccessTool(
                  "drone-analysis::change-detection",
                )}
              />
            </>
          )}

          {activeTool === "droneVideos" && (
            <DroneVideo
              onClose={() => setActiveTool(null)}
              onExpandedChange={handleDroneVideoExpandedChange}
            />
          )}

          {activeTool === "timeLapse" && (
            <TimeLapse
              map={map}
              onClose={() => setActiveTool(null)}
              onExpandedChange={handleTimeLapseExpandedChange}
            />
          )}

          {activeTool === "changeDetection" && (
            <ChangeDetection
              map={map}
              onClose={() => setActiveTool(null)}
              onExpandedChange={handleChangeDetectionExpandedChange}
            />
          )}

          {activeTool === "measurement" && (
            <Measurement map={map} onClose={() => setActiveTool(null)} />
          )}

          {activeTool === "flyTo" && (
            <>
              <PanelHeader title="Fly To" onClose={() => setActiveTool(null)} />
              <FlyTo
                filters={filters}
                setFilters={setFilters}
                setLayerVisibility={setLayerVisibility}
              />
            </>
          )}
        </div>
      )}
    </>
  );
}

function PanelHeader({ title, onClose }) {
  return (
    <div className="flex shrink-0 items-center justify-between border-b border-[#0c3d2d] px-4 py-2.5">
      <span className="text-[12px] font-bold uppercase tracking-wide">
        {title}
      </span>

      <button
        type="button"
        onClick={onClose}
        className="flex h-6 w-6 items-center justify-center rounded text-white/50 transition hover:bg-[#0a3327] hover:text-white"
        title="Close"
      >
        <X size={14} />
      </button>
    </div>
  );
}
