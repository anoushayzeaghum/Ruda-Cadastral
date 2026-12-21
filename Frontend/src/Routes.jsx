import React from "react";
import { Navigate, Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import AreaLayout from "./layouts/AreaLayout";
import ProtectedRoute from "./pages/Auth/ProtectedRoute";
import SuperAdminRoute from "./pages/Auth/SuperAdminRoute";
import PagePermissionRoute from "./pages/Auth/PagePermissionRoute";

import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import LandingPage from "./pages/LandingPage/LandingPage";
import MapPage from "./pages/Mapview/MapPage";
import Demarcation from "./pages/Demarcation/Demarcation";
import SocietyMapPage from "./pages/SocietyMapDashboard/SocietyMapPage";
import Society3DMapPage from "./pages/3DMapview/Society3DMapPage";
import Society3DMapUploadPage from "./pages/Cesium3DModelUpload/Society3DMapPage";
import MetaverseDashboard from "./pages/GISMetaverse/MetaverseDashboard";
import MetaverseKMZLogs from "./pages/GISMetaverse/tools/Layers/KMZLogs";
import FlyToDashboard from "./pages/FlyToDedicated/FlyToDashboard";
import MasterPlanDashboard from "./pages/MasterPlan/MasterPlanDashboard";
import VirtualTourPage from "./pages/VirtualTour/VirtualTourPage";

// ============================================================
// NEW RUDA ADMIN DASHBOARD
// src/pages/AdminDashboard/Dashboard/
// ============================================================
import Dashboard from "./pages/AdminDashboard/Dashboard/Dashboard";

// ============================================================
// NEW ADMIN UI PAGES
// src/pages/AdminDashboard/Admin/
// ============================================================
import DataManagement from "./pages/AdminDashboard/Admin/DataManagement";
import ShapefileImport from "./pages/AdminDashboard/Admin/ShapefileImport";
import PlotManagement from "./pages/AdminDashboard/Admin/PlotManagement";
import PlotDetails from "./pages/AdminDashboard/Admin/PlotDetails";
import TransferPlotData from "./pages/AdminDashboard/Admin/TransferPlotData";
import Transfers from "./pages/AdminDashboard/Admin/Transfers";
import SimpleAdminPage from "./pages/AdminDashboard/Admin/SimpleAdminPage";
import UserPermissions from "./pages/AdminDashboard/Admin/UserPermissions";
import AdminKMZLogs from "./pages/AdminDashboard/Admin/KMZMapLogs";

// ============================================================
// AREA / SHAPEFILE MODULES
// src/pages/AdminDashboard/ShapefileImport/
// ============================================================
import District from "./pages/AdminDashboard/ShapefileImport/GISLayersDatasets/District";
import Tehsil from "./pages/AdminDashboard/ShapefileImport/GISLayersDatasets/Tehsil";
import Mauza from "./pages/AdminDashboard/ShapefileImport/GISLayersDatasets/Mauza";
import Khasra from "./pages/AdminDashboard/ShapefileImport/GISLayersDatasets/Khasra";
import Murabba from "./pages/AdminDashboard/ShapefileImport/GISLayersDatasets/Murabba";
import Square from "./pages/AdminDashboard/ShapefileImport/GISLayersDatasets/Square";
import Acre from "./pages/AdminDashboard/ShapefileImport/GISLayersDatasets/Acre";
import Trijunction from "./pages/AdminDashboard/ShapefileImport/GISLayersDatasets/Trijunction";
import FieldPoints from "./pages/AdminDashboard/ShapefileImport/GISLayersDatasets/FieldPoints";
import ProjectBoundary from "./pages/AdminDashboard/ShapefileImport/RudaProjectsDatasets/ProjectBoundary";
import BlockBoundary from "./pages/AdminDashboard/ShapefileImport/RudaProjectsDatasets/BlockBoundary";
import MasterPlanPlotData from "./pages/AdminDashboard/ShapefileImport/RudaProjectsDatasets/MasterPlanPlotData";
import SpotLevel from "./pages/AdminDashboard/ShapefileImport/RudaProjectsDatasets/SpotLevel";
import WaterSupplyPoints from "./pages/AdminDashboard/ShapefileImport/RudaProjectsDatasets/WaterSupplyPoints";
import WaterSupplyLines from "./pages/AdminDashboard/ShapefileImport/RudaProjectsDatasets/WaterSupplyLines";
import SewerPoints from "./pages/AdminDashboard/ShapefileImport/RudaProjectsDatasets/SewerPoints";
import SewerLines from "./pages/AdminDashboard/ShapefileImport/RudaProjectsDatasets/SewerLines";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public entry points */}
      <Route path="/" element={<Navigate to="/landing" replace />} />
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Everything below requires authentication */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          {/* ====================================================
              ADMIN DASHBOARD
             ==================================================== */}
          <Route
            path="/dashboard"
            element={
              <PagePermissionRoute pageKey="dashboard">
                <Dashboard />
              </PagePermissionRoute>
            }
          />

          {/* ====================================================
              DATA MANAGEMENT
             ==================================================== */}
          <Route
            path="/data-management"
            element={
              <PagePermissionRoute pageKey="data-management">
                <DataManagement />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/data-management/import"
            element={
              <PagePermissionRoute pageKey="data-management">
                <ShapefileImport />
              </PagePermissionRoute>
            }
          />

          {/* ====================================================
              PLOT MANAGEMENT
             ==================================================== */}
          <Route
            path="/plot-management"
            element={
              <PagePermissionRoute pageKey="plot-management">
                <PlotManagement />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/plot-management/details"
            element={
              <PagePermissionRoute pageKey="plot-management">
                <PlotDetails />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/plot-management/transfer"
            element={
              <PagePermissionRoute pageKey="plot-management">
                <TransferPlotData />
              </PagePermissionRoute>
            }
          />

          {/* ====================================================
              TRANSFERS
             ==================================================== */}
          <Route
            path="/transfers"
            element={
              <PagePermissionRoute pageKey="transfers">
                <Transfers />
              </PagePermissionRoute>
            }
          />

          {/* ====================================================
              ADMIN PLACEHOLDER PAGES
             ==================================================== */}
          <Route
            path="/reports"
            element={
              <PagePermissionRoute pageKey="reports">
                <SimpleAdminPage
                  title="Reports"
                  description="View and manage RUDA GIS reports."
                />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <PagePermissionRoute pageKey="settings">
                <SimpleAdminPage
                  title="Settings"
                  description="Manage RUDA GIS administration settings."
                />
              </PagePermissionRoute>
            }
          />
          <Route element={<SuperAdminRoute />}>
            <Route
              path="/user-permissions"
              element={<UserPermissions />}
            />
            <Route
              path="/users"
              element={<Navigate to="/user-permissions" replace />}
            />
          </Route>
          <Route
            path="/kmz-logs"
            element={
              <PagePermissionRoute pageKey="kmz-logs">
                <AdminKMZLogs />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/kmz-map-logs"
            element={
              <PagePermissionRoute pageKey="kmz-logs">
                <AdminKMZLogs />
              </PagePermissionRoute>
            }
          />

          {/* ====================================================
              EXISTING APPLICATION ROUTES
             ==================================================== */}
          <Route
            path="/demarcation"
            element={
              <PagePermissionRoute pageKey="demarcation">
                <Demarcation />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/Mapview"
            element={
              <PagePermissionRoute pageKey="cadastral-map">
                <MapPage />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/cadastral-map"
            element={
              <PagePermissionRoute pageKey="cadastral-map">
                <MapPage />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/society-map"
            element={
              <PagePermissionRoute pageKey="society-map">
                <SocietyMapPage />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/society-3d"
            element={
              <PagePermissionRoute pageKey="society-3d">
                <Society3DMapPage />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/gis-metaverse"
            element={
              <PagePermissionRoute pageKey="gis-metaverse">
                <MetaverseDashboard />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/gis-metaverse/kmz-logs"
            element={
              <PagePermissionRoute pageKey="gis-metaverse">
                <MetaverseKMZLogs />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/virtual-tour"
            element={
              <PagePermissionRoute pageKey="virtual-tour">
                <VirtualTourPage />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/flyto-dashboard"
            element={
              <PagePermissionRoute pageKey="flyto-dashboard">
                <FlyToDashboard />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/masterplan"
            element={
              <PagePermissionRoute pageKey="masterplan">
                <MasterPlanDashboard />
              </PagePermissionRoute>
            }
          />
          <Route
            path="/society-3d-upload"
            element={
              <PagePermissionRoute pageKey="society-3d-upload">
                <Society3DMapUploadPage />
              </PagePermissionRoute>
            }
          />

          {/* ====================================================
              SHAPEFILE / ShapefileImport ROUTES
              The new Import Center links to these URLs.
             ==================================================== */}
          <Route
            path="/area"
            element={
              <PagePermissionRoute pageKey="data-management">
                <AreaLayout />
              </PagePermissionRoute>
            }
          >
            <Route path="district" element={<District />} />
            <Route path="tehsil" element={<Tehsil />} />
            <Route path="mauza" element={<Mauza />} />
            <Route path="khasra" element={<Khasra />} />
            <Route path="square" element={<Square />} />
            <Route path="acre" element={<Acre />} />
            <Route path="trijunction" element={<Trijunction />} />
            <Route path="fieldpoints" element={<FieldPoints />} />
            <Route path="murabba" element={<Murabba />} />
            <Route path="project-boundary" element={<ProjectBoundary />} />
            <Route path="block-boundary" element={<BlockBoundary />} />
            <Route path="masterplan-plot-data" element={<MasterPlanPlotData />} />
            <Route path="spot-level" element={<SpotLevel />} />
            <Route path="water-supply-points" element={<WaterSupplyPoints />} />
            <Route path="water-supply-lines" element={<WaterSupplyLines />} />
            <Route path="sewer-points" element={<SewerPoints />} />
            <Route path="sewer-lines" element={<SewerLines />} />
            <Route
              path="society-3d-upload"
              element={<Society3DMapUploadPage />}
            />
          </Route>
        </Route>
      </Route>

      {/* Optional fallback */}
      <Route path="*" element={<Navigate to="/landing" replace />} />
    </Routes>
  );
};

export default AppRoutes;
