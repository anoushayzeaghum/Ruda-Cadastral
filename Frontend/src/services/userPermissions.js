import axios from "axios";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api"
).replace(/\/$/, "");

export const PERMISSION_ACTIONS = ["read", "create", "update", "delete"];

export const PAGE_PERMISSION_GROUPS = [
  {
    label: "Landing page components",
    pages: [
      {
        key: "gis-metaverse",
        label: "RUDA GIS Metaverse",
        tools: [
          {
            key: "layers",
            label: "Layers",
            tools: [
              { key: "administrative", label: "Administrative" },
              { key: "master-plan", label: "Master Plan" },
              { key: "cadastral", label: "Cadastral" },
              { key: "topographic", label: "Topographic" },
              { key: "hydrology", label: "Hydrology" },
              {
                key: "flood-extent-scenarios",
                label: "Flood Extent Scenarios",
              },
              { key: "project", label: "Project" },
              {
                key: "private-housing-schemes",
                label: "Private Housing Schemes",
              },
              { key: "base-data", label: "Base Data" },
            ],
          },
          { key: "filter", label: "Filter" },
          {
            key: "drone-analysis",
            label: "Drone Analysis",
            tools: [
              { key: "time-lapse", label: "Time Lapse" },
              { key: "change-detection", label: "Change Detection" },
            ],
          },
          { key: "drone-videos", label: "Drone Videos" },
          { key: "measurement", label: "Measurement" },
          { key: "basemaps", label: "Basemaps" },
          { key: "fly-to", label: "Fly To" },
          { key: "import", label: "Import" },
        ],
      },
      {
        key: "cadastral-map",
        label: "Land Information System",
        tools: [
          {
            key: "layer-manager",
            label: "Layer Manager",
            tools: [
              {
                key: "administrative-boundaries",
                label: "Administrative Boundaries",
                tools: [
                  { key: "district-boundary", label: "District Boundary" },
                  { key: "tehsil-boundary", label: "Tehsil Boundary" },
                  { key: "mauza-boundary", label: "Mauza Boundary" },
                  { key: "khasra-boundary", label: "Khasra Boundary" },
                  { key: "possession-land", label: "Possession Land" },
                  { key: "awarded-land", label: "Awarded Land" },
                  { key: "state-land", label: "State Land" },
                  { key: "square-boundary", label: "Square Boundary" },
                  { key: "acre-boundary", label: "Acre Boundary" },
                ],
              },
              {
                key: "ruda-boundaries",
                label: "RUDA Boundaries",
                tools: [
                  { key: "ruda-boundary", label: "RUDA Boundary" },
                  { key: "proposed-roads", label: "Proposed Roads" },
                  { key: "geodetic-network", label: "Geodetic Network" },
                ],
              },
              {
                key: "base-data",
                label: "Base Data",
                tools: [
                  { key: "tri-junction-points", label: "Tri Junction Points" },
                  { key: "field-points", label: "Field Points" },
                ],
              },
            ],
          },
          { key: "toolbox", label: "Toolbox" },
          { key: "draw-aoi", label: "Draw AOI" },
          {
            key: "raster-data",
            label: "Raster Data",
            tools: [{ key: "massavi", label: "Massavi" }],
          },
          { key: "basemap", label: "Basemap" },
          { key: "import-data", label: "Import Data" },
          { key: "multiple-khasra-selection", label: "Multiple Khasra Selection" },
        ],
      },
      {
        key: "masterplan",
        label: "RUDA Masterplan",
        tools: [
          {
            key: "layers",
            label: "RUDA Master Plan Layers",
            tools: [
              { key: "projects", label: "Projects" },
              { key: "planning-boundary", label: "Planning Boundary" },
              { key: "master-plan-phases", label: "Master Plan Phases" },
              {
                key: "notified-principle-zoning",
                label: "MP Notified Principle Zoning",
              },
              {
                key: "principle-land-use-zoning",
                label: "Principle Land Use Zoning",
              },
              { key: "city-level-services", label: "City Level Services" },
              { key: "proposed-roads", label: "Proposed Roads" },
              { key: "nha-proposed-road", label: "NHA Proposed Road" },
              { key: "precinct-boundary", label: "Precinct Boundary" },
              {
                key: "river-training-works",
                label: "River Training Works - RTW",
              },
              { key: "wwtp", label: "WWTP" },
            ],
          },
        ],
      },
      {
        key: "digital-twin",
        label: "Digital Twin",
        tools: [{ key: "external-viewer", label: "External Digital Twin Viewer" }],
      },
      {
        key: "dashboard",
        label: "Administration Portal",
        tools: [
          { key: "data-management", label: "Data Management" },
          {
            key: "plot-management",
            label: "Plot Management",
            tools: [
              { key: "plot-explorer", label: "Plot Explorer" },
              { key: "transfer-plot-data", label: "Transfer Plot Data" },
            ],
          },
          { key: "transfers", label: "Transfers" },
          { key: "kmz-map-logs", label: "KMZ Map Logs" },
          { key: "reports", label: "Reports" },
        ],
      },
      {
        key: "demarcation",
        label: "Plot Information System",
        tools: [
          { key: "plot-search", label: "Plot Search" },
          { key: "plot-details", label: "Plot Details" },
          { key: "selected-plots", label: "Selected Plots" },
          { key: "land-use-breakdown", label: "Land Use Breakdown" },
          { key: "map-legend", label: "Map Legend" },
          {
            key: "print-reports",
            label: "Print Reports",
            tools: [
              { key: "site-plan", label: "Print Site Plan" },
              { key: "part-plan", label: "Print Part Plan" },
              { key: "report", label: "Print Report" },
              {
                key: "official-demarcation",
                label: "Print Official Demarcation",
              },
              {
                key: "possession-certificate",
                label: "Print Possession Certificate",
              },
              { key: "transfer-letter", label: "Print Transfer Letter" },
            ],
          },
        ],
      },
      {
        key: "society-3d",
        label: "3D GeoVerse",
        tools: [
          {
            key: "layer-manager",
            label: "3D Layer Manager",
            tools: [
              { key: "basemap", label: "Basemap" },
              {
                key: "project-3d-layers",
                label: "Project 3D Layers",
                tools: [
                  { key: "project-boundary", label: "Project Boundary" },
                  { key: "master-plan", label: "Master Plan" },
                  { key: "buildings-3d", label: "3D Buildings" },
                ],
              },
            ],
          },
          { key: "3d-extrusion", label: "3D Extrusion" },
        ],
      },
      {
        key: "society-3d-upload",
        label: "3D BIM Model Viewer",
        tools: [
          {
            key: "layer-manager",
            label: "3D Layer Manager",
            tools: [
              { key: "basemap", label: "Basemap" },
              { key: "project-boundary", label: "Project Boundary" },
              { key: "master-plan", label: "Master Plan" },
            ],
          },
          { key: "bim-model", label: "3D BIM Model" },
          { key: "upload-model", label: "Upload 3D Model" },
        ],
      },
      {
        key: "flyto-dashboard",
        label: "Location Intelligence",
        tools: [
          { key: "filter", label: "Filter" },
          { key: "attribute-search", label: "Attribute Search" },
          { key: "basemaps", label: "Basemaps" },
          { key: "layers", label: "Layers" },
          { key: "fly-to", label: "Fly To" },
          { key: "measurement", label: "Measurement" },
        ],
      },
      {
        key: "virtual-tour",
        label: "RUDA Virtual Tour",
        tools: [
          { key: "gallery", label: "Gallery" },
          { key: "information", label: "Information" },
          { key: "fullscreen", label: "Fullscreen" },
          {
            key: "more-controls",
            label: "More Controls",
            tools: [
              { key: "motion", label: "Motion" },
              { key: "auto-rotate", label: "Auto Rotate" },
              { key: "zoom-in", label: "Zoom In" },
              { key: "zoom-out", label: "Zoom Out" },
              { key: "reset-view", label: "Reset View" },
              { key: "pan-up", label: "Pan Up" },
              { key: "pan-down", label: "Pan Down" },
              { key: "pan-left", label: "Pan Left" },
              { key: "pan-right", label: "Pan Right" },
            ],
          },
        ],
      },
    ],
  },
  {
    label: "Administration pages",
    pages: [
      { key: "data-management", label: "Data Management" },
      { key: "plot-management", label: "Plot Management" },
      { key: "transfers", label: "Transfers" },
      { key: "kmz-logs", label: "KMZ Map Logs" },
      { key: "reports", label: "Reports" },
      { key: "settings", label: "Settings" },
      { key: "society-map", label: "Society Map" },
    ],
  },
];

export const flattenPageTools = (page, tools = page.tools || []) => {
  const flatten = (toolList, parentKey, depth) =>
    toolList.flatMap((tool) => {
      const permissionKey = `${parentKey}::${tool.key}`;
      return [
        { ...tool, permissionKey, depth },
        ...flatten(tool.tools || [], permissionKey, depth + 1),
      ];
    });

  return flatten(tools, page.key, 1);
};

export const hasPagePermission = (permissions, key, action = "read") => {
  if (permissions?.[key]?.[action] !== true) return false;

  const path = key.split("::");
  return path.slice(1).every((_, index) => {
    const parentKey = path.slice(0, index + 1).join("::");
    return permissions?.[parentKey]?.read === true;
  });
};

export const PERMISSION_PAGES = PAGE_PERMISSION_GROUPS.flatMap(
  (group) =>
    group.pages.flatMap((page) => [
      { key: page.key, label: page.label },
      ...flattenPageTools(page).map(({ permissionKey, label }) => ({
        key: permissionKey,
        label,
      })),
    ]),
);

export const getStoredUser = () => {
  try {
    return JSON.parse(sessionStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
};

const authConfig = () => {
  const token = sessionStorage.getItem("accessToken");
  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }
  return { headers: { Authorization: `Bearer ${token}` } };
};

const unwrapData = (response) => response?.data?.data ?? response?.data;

export const getAdminUsers = async () => {
  const response = await axios.get(
    `${API_BASE_URL}/user-management/`,
    authConfig(),
  );
  const users = unwrapData(response);
  if (!Array.isArray(users)) {
    throw new Error("The server returned an invalid user list.");
  }
  return users;
};

export const createManagedUser = async (user) => {
  const response = await axios.post(
    `${API_BASE_URL}/user-management/`,
    user,
    authConfig(),
  );
  return unwrapData(response);
};

export const updateManagedUser = async (userId, user) => {
  const response = await axios.patch(
    `${API_BASE_URL}/user-management/${userId}/`,
    user,
    authConfig(),
  );
  return unwrapData(response);
};

export const deleteManagedUser = async (userId) => {
  await axios.delete(
    `${API_BASE_URL}/user-management/${userId}/`,
    authConfig(),
  );
};

export const getUserRoles = async () => {
  const response = await axios.get(
    `${API_BASE_URL}/user-roles/`,
    authConfig(),
  );
  const roles = unwrapData(response);
  if (!Array.isArray(roles)) {
    throw new Error("The server returned an invalid role list.");
  }
  return roles;
};

export const createUserRole = async (name) => {
  const response = await axios.post(
    `${API_BASE_URL}/user-roles/`,
    { name },
    authConfig(),
  );
  return unwrapData(response);
};

export const updateUserRole = async (key, name) => {
  const response = await axios.patch(
    `${API_BASE_URL}/user-roles/${key}/`,
    { name },
    authConfig(),
  );
  return unwrapData(response);
};

export const deleteUserRole = async (key) => {
  await axios.delete(`${API_BASE_URL}/user-roles/${key}/`, authConfig());
};

export const getUserPagePermissions = async (userId) => {
  const response = await axios.get(
    `${API_BASE_URL}/user-permissions/`,
    {
      ...authConfig(),
      params: { user_id: userId },
    },
  );
  return unwrapData(response)?.page_permissions || {};
};

export const saveUserPagePermissions = async (userId, pagePermissions) => {
  const response = await axios.post(
    `${API_BASE_URL}/user-permissions/`,
    { user_id: userId, page_permissions: pagePermissions },
    authConfig(),
  );
  return unwrapData(response)?.page_permissions || {};
};
