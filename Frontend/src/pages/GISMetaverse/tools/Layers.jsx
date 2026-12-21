import AdministrativeBoundaries from "./Layers/AdministrativeBoundaries";
import RUDAMasterPlan from "./Layers/RUDAMasterPlan";
import Cadastral from "./Layers/Cadastral";
import Topographic from "./Layers/Topographic";
import Hydrology from "./Layers/Hydrology";
import FloodExtentScenarios from "./Layers/FloodExtentScenarios";
import BaseData from "./Layers/BaseData";
import ProjectMasterPlan from "./Layers/ProjectMasterPlan";
import PrivateHousingSchemes from "./Layers/PrivateHousingSchemes";
import { LAYER_PANEL_SCROLL } from "./Layers/_layerScroll";
import { hasPagePermission } from "../../../services/userPermissions";

export default function LayersPanel({
  map,
  filters,
  layerVisibility,
  setLayerVisibility,
  adminBoundaryVisibility,
  setAdminBoundaryVisibility,
  pageAccess,
}) {
  const selectedProjectId = filters?.projectId;
  const canAccessLayerGroup = (key) =>
    pageAccess?.isSuperAdmin === true ||
    hasPagePermission(
      pageAccess?.permissions,
      `gis-metaverse::layers::${key}`,
    );

  return (
    <div
      className={`max-h-[calc(70vh-2.5rem)] text-[12px] font-semibold sm:max-h-[min(500px,calc(100vh-120px))] ${LAYER_PANEL_SCROLL}`}
    >
      {canAccessLayerGroup("administrative") ? (
        <AdministrativeBoundaries
          map={map}
          adminBoundaryVisibility={adminBoundaryVisibility}
          setAdminBoundaryVisibility={setAdminBoundaryVisibility}
        />
      ) : null}
      {canAccessLayerGroup("master-plan") ? <RUDAMasterPlan map={map} /> : null}
      {canAccessLayerGroup("cadastral") ? (
        <Cadastral map={map} selectedProjectId={selectedProjectId} />
      ) : null}
      {canAccessLayerGroup("topographic") ? <Topographic map={map} /> : null}
      {canAccessLayerGroup("hydrology") ? <Hydrology map={map} /> : null}
      {canAccessLayerGroup("flood-extent-scenarios") ? (
        <FloodExtentScenarios map={map} />
      ) : null}
      {canAccessLayerGroup("project") ? (
        <ProjectMasterPlan
          map={map}
          selectedProjectId={selectedProjectId}
          layerVisibility={layerVisibility}
          setLayerVisibility={setLayerVisibility}
        />
      ) : null}
      {canAccessLayerGroup("private-housing-schemes") ? (
        <PrivateHousingSchemes map={map} />
      ) : null}
      {canAccessLayerGroup("base-data") ? <BaseData map={map} /> : null}
    </div>
  );
}
