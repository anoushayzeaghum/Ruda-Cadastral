from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from api.views import *
from api.views.LandRecord.ListLandRecord import ListLandRecordView
from api.views.LandRecord.GeoLandRecord import GeoLandRecordViewSet
from api.views.RudaMasterPlan import *
from api.views.GISMetaverse import *


from api.views.RudaMasterPlan.KlmToSaggianView.ListKlmToSaggianView import ListKlmToSaggianView
from api.views.RudaMasterPlan.KlmToSaggianView.CreateKlmToSaggianView import CreateKlmToSaggianView
from api.views.RudaMasterPlan.KlmToSaggianView.UpdateKlmToSaggianView import UpdateKlmToSaggianView
from api.views.RudaMasterPlan.KlmToSaggianView.DeleteKlmToSaggianView import DeleteKlmToSaggianView


from api.views.SquareView.import_square_shapefile import import_square_shapefile
from api.views.AcreView.import_acre_shapefile import import_acre_shapefile
from api.views.Trijunction.import_trijunction_shapefile import import_trijunction_shapefile
from api.views.FieldPointsView.import_fieldpoints_shapefile import import_fieldpoints_shapefile
from api.views.GISMetaverse.ProjectBoundaryView.import_projectboundary_shapefile import import_projectboundary_shapefile

from api.views.RudaMasterPlan.RudaNotifiedPhasesBoundary import (
    CreateRudaNotifiedPhasesBoundaryView,
    DeleteRudaNotifiedPhasesBoundaryView,
    ListRudaNotifiedPhasesBoundaryView,
    UpdateRudaNotifiedPhasesBoundaryView,
)


router = DefaultRouter()
router.register(r"land-records", ListLandRecordView, basename="land-records")
router.register(r"land-record-polygons", GeoLandRecordViewSet, basename="land-record-polygons")

router.register(r"kmz-print-logs", KmzPrintLogViewSet, basename="kmz-print-log")

#--------------------------------- User View ---------------------------------
router.register(r'create-user', UserCreateView, basename='create-user')
router.register(r'login-user', UserLoginDashboardCreateView, basename='login-user')
router.register(r'get-user', GetUserView, basename='get-user')
router.register(
    r'user-management',
    UserManagementViewSet,
    basename='user-management',
)
router.register(
    r'user-roles',
    UserRoleViewSet,
    basename='user-roles',
)
router.register(
    r'user-permissions',
    UserPagePermissionViewSet,
    basename='user-permissions',
)
router.register(r'update-user', UserUpdateView, basename='update-user')

#--------------------------------- District View ---------------------------------
router.register(r"district", ListDistrictView, basename="district")

#--------------------------------- Tehsil View ---------------------------------
router.register(r"tehsil", ListTehsilView, basename="tehsil")

#--------------------------------- Mauza View ---------------------------------
router.register(r"mauza", ListMauzaView, basename="mauza")
router.register(r"mauza/create", CreateMauzaView, basename="create-mauza")
router.register(r"mauza/update", UpdateMauzaView, basename="update-mauza")
router.register(r"mauza/delete", DeleteMauzaView, basename="delete-mauza")
router.register(r"mauza/import", ImportMauzaView, basename="import-mauza")

#--------------------------------- Ruda Mauza View ---------------------------------
router.register(r"rudamauza", ListRudaMauzaView, basename="rudamauza")
router.register(r"rudamauza/create", CreateRudaMauzaView, basename="create-ruda-mauza")
router.register(r"rudamauza/update", UpdateRudaMauzaView, basename="update-ruda-mauza")
router.register(r"rudamauza/delete", DeleteRudaMauzaView, basename="delete-ruda-mauza")

router.register(r"rudasquare", ListRudaSquareView, basename="rudasquare",)
router.register(r"rudasquare/create", CreateRudaSquareView, basename="create-ruda-square",)
router.register(r"rudasquare/update", UpdateRudaSquareView, basename="update-ruda-square",)
router.register(r"rudasquare/delete", DeleteRudaSquareView, basename="delete-ruda-square",)
#--------------------------------- Khasra View ---------------------------------
router.register(r"khasra", ListKhasraView, basename="khasra")   
router.register(r"khasra/create", CreateKhasraView, basename="create-khasra")
router.register(r"khasra/update", UpdateKhasraView, basename="update-khasra")
router.register(r"khasra/delete", DeleteKhasraView, basename="delete-khasra")

#--------------------------------- Khasra View ---------------------------------
router.register(r"rudakhasra", ListRudaKhasraView, basename="rudakhasra")   
router.register(r"rudakhasra/create", CreateRudaKhasraView, basename="create-ruda-khasra")
router.register(r"rudakhasra/update", UpdateRudaKhasraView, basename="update-ruda-khasra")
router.register(r"rudakhasra/delete", DeleteRudaKhasraView, basename="delete-ruda-khasra")

#------------------------------ Society View ------------------------------
router.register(r"society", ListSocietyView, basename="society")
router.register(r"society/create", CreateSocietyView, basename="create-society")
router.register(r"society/update", UpdateSocietyView, basename="update-society")
router.register(r"society/delete", DeleteSocietyView, basename="delete-society")

#------------------------------ Master Plan View ------------------------------
router.register(r"masterplan", ListMasterPlanView, basename="masterplan")
router.register(r"masterplan/create", CreateMasterPlanView, basename="create-masterplan")
router.register(r"masterplan/update", UpdateMasterPlanView, basename="update-masterplan")
router.register(r"masterplan/delete", DeleteMasterPlanView, basename="delete-masterplan")

#------------------------------ Spot Level View ------------------------------
router.register(r"spot-level", ListSpotLevelView, basename="spot-level")
router.register(r"spot-level/create", CreateSpotLevelView, basename="create-spot-level")
router.register(r"spot-level/update", UpdateSpotLevelView, basename="update-spot-level")
router.register(r"spot-level/delete", DeleteSpotLevelView, basename="delete-spot-level")

#------------------------------ Contour View ------------------------------
router.register(r"contour", ListContourView, basename="contour")
router.register(r"contour/create", CreateContourView, basename="create-contour")
router.register(r"contour/update", UpdateContourView, basename="update-contour")
router.register(r"contour/delete", DeleteContourView, basename="delete-contour")

#------------------------------ Ruda Proposed Roads View ------------------------------
router.register(r"ruda-proposed-roads", ListRudaProposedRoadsView, basename="ruda-proposed-roads")
router.register(r"ruda-proposed-roads/create", CreateRudaProposedRoadsView, basename="create-ruda-proposed-roads")
router.register(r"ruda-proposed-roads/update", UpdateRudaProposedRoadsView, basename="update-ruda-proposed-roads")
router.register(r"ruda-proposed-roads/delete", DeleteRudaProposedRoadsView, basename="delete-ruda-proposed-roads")

#------------------------------ Ruda Boundary View ------------------------------
router.register(r"ruda", ListRudaBoundaryView, basename="ruda")
router.register(r"ruda/create", CreateRudaBoundaryView, basename="create-ruda")
router.register(r"ruda/update", UpdateRudaBoundaryView, basename="update-ruda")
router.register(r"ruda/delete", DeleteRudaBoundaryView, basename="delete-ruda")

#------------------------------ Ruda Boundary View ------------------------------
router.register(r"trijunction", ListTrijunctionView, basename="trijunction")
router.register(r"trijunction/create", CreateTrijunctionView, basename="create-trijunction")
router.register(r"trijunction/update", UpdateTrijunctionView, basename="update-trijunction")
router.register(r"trijunction/delete", DeleteTrijunctionView, basename="delete-trijunction")

#------------------------------ Square View ------------------------------
router.register(r"square", ListSquareView, basename="square")
router.register(r"square/create", CreateSquareView, basename="create-square")
router.register(r"square/update", UpdateSquareView, basename="update-square")
router.register(r"square/delete", DeleteSquareView, basename="delete-square")

#------------------------------ Acre View ------------------------------
router.register(r"acre", ListAcreView, basename="acre")
router.register(r"acre/create", CreateAcreView, basename="create-acre")
router.register(r"acre/update", UpdateAcreView, basename="update-acre")
router.register(r"acre/delete", DeleteAcreView, basename="delete-acre")

#------------------------------ Field Points View ------------------------------
router.register(r"fieldpoints", ListFieldPointsView, basename="fieldpoints")
router.register(r"fieldpoints/create", CreateFieldPointsView, basename="create-fieldpoints")
router.register(r"fieldpoints/update", UpdateFieldPointsView, basename="update-fieldpoints")
router.register(r"fieldpoints/delete", DeleteFieldPointsView, basename="delete-fieldpoints")

#------------------------------ Geodetic Network View ------------------------------
router.register(r"geodeticnetwork", ListGeodeticNetworkView, basename="geodeticnetwork")
router.register(r"geodeticnetwork/create", CreateGeodeticNetworkView, basename="create-geodeticnetwork")
router.register(r"geodeticnetwork/update", UpdateGeodeticNetworkView, basename="update-geodeticnetwork")
router.register(r"geodeticnetwork/delete", DeleteGeodeticNetworkView, basename="delete-geodeticnetwork")

# ------------------------------ Project Views ------------------------------
router.register(r"project", ListProjectView, basename="project")
router.register(r"project/create", CreateProjectView, basename="create-project")
router.register(r"project/update", UpdateProjectView, basename="update-project")
router.register(r"project/delete", DeleteProjectView, basename="delete-project")


# ------------------------------ Block Views ------------------------------
router.register(r"block", ListBlockView, basename="block")
router.register(r"block/create", CreateBlockView, basename="create-block")
router.register(r"block/update", UpdateBlockView, basename="update-block")
router.register(r"block/delete", DeleteBlockView, basename="delete-block")

# ------------------------------ BLock Level Views ------------------------------
router.register(r"block-level", ListBlockLevelView, basename="block-level")
router.register(r"block-level/create", CreateBlockLevelView, basename="create-block-level")
router.register(r"block-level/update", UpdateBlockLevelView, basename="update-block-level")
router.register(r"block-level/delete", DeleteBlockLevelView, basename="delete-block-level")

# ------------------------------ Plot Views ------------------------------
router.register(r"plot", ListPlotView, basename="plot")
router.register(r"plot/create", CreatePlotView, basename="create-plot")
router.register(r"plot/update", UpdatePlotView, basename="update-plot")
router.register(r"plot/delete", DeletePlotView, basename="delete-plot")

# ------------------------------ Road Views ------------------------------
router.register(r"road", ListRoadView, basename="road")
router.register(r"road/create", CreateRoadView, basename="create-road")
router.register(r"road/update", UpdateRoadView, basename="update-road")
router.register(r"road/delete", DeleteRoadView, basename="delete-road")

# ------------------------------ Camera Location Views ------------------------------
router.register(r"camera-location", ListCameraLocationView, basename="camera-location")
router.register(r"camera-location/create", CreateCameraLocationView, basename="create-camera-location")
router.register(r"camera-location/update", UpdateCameraLocationView, basename="update-camera-location")
router.register(r"camera-location/delete", DeleteCameraLocationView, basename="delete-camera-location")

# ------------------------------ SW PointViews ------------------------------
router.register(r"swpoint-cb1", ListSWPointView, basename="swpoint-cb1")
router.register(r"swpoint-cb1/create", CreateSWPointView, basename="create-swpoint-cb1")
router.register(r"swpoint-cb1/update", UpdateSWPointView, basename="update-swpoint-cb1")
router.register(r"swpoint-cb1/delete", DeleteSWPointView, basename="delete-swpoint-cb1")

# ------------------------------ WSL CB1 Views ------------------------------
router.register(r"wsl-cb1", ListWSLView, basename="wsl-cb1")
router.register(r"wsl-cb1/create", CreateWSLView, basename="create-wsl-cb1")
router.register(r"wsl-cb1/update", UpdateWSLView, basename="update-wsl-cb1")
router.register(r"wsl-cb1/delete", DeleteWSLView, basename="delete-wsl-cb1")

# ------------------------------ WS Point Features CB1 ------------------------------
router.register(r"wspoint-features-cb1", ListWSPointView, basename="wspoint-features-cb1")
router.register(r"wspoint-features-cb1/create", CreateWSPointView, basename="create-wspoint-features-cb1")
router.register(r"wspoint-features-cb1/update", UpdateWSPointView, basename="update-wspoint-features-cb1")
router.register(r"wspoint-features-cb1/delete", DeleteWSPointView, basename="delete-wspoint-features-cb1")

# ------------------------------ Project Mauza Views ------------------------------
router.register(r"project-mauza", ListProjectMauzaView, basename="project-mauza")
router.register(r"project-mauza/create", CreateProjectMauzaView, basename="create-project-mauza")
router.register(r"project-mauza/delete", DeleteProjectMauzaView, basename="delete-project-mauza")

# ------------------------------ RUDA Master Plan Views ------------------------------
router.register(r"city-level-service", ListCityLevelServiceView, basename="city-level-service")
router.register(r"city-level-service/create", CreateCityLevelServiceView, basename="create-city-level-service")
router.register(r"city-level-service/update", UpdateCityLevelServiceView, basename="update-city-level-service")
router.register(r"city-level-service/delete", DeleteCityLevelServiceView, basename="delete-city-level-service")

router.register(r"precient-boundary", ListPrecientBoundaryView, basename="precient-boundary")
router.register(r"precient-boundary/create", CreatePrecientBoundaryView, basename="create-precient-boundary")
router.register(r"precient-boundary/update", UpdatePrecientBoundaryView, basename="update-precient-boundary")
router.register(r"precient-boundary/delete", DeletePrecientBoundaryView, basename="delete-precient-boundary")

router.register(r"river", ListRiverView, basename="river")
router.register(r"river/create", CreateRiverView, basename="create-river")
router.register(r"river/update", UpdateRiverView, basename="update-river")
router.register(r"river/delete", DeleteRiverView, basename="delete-river")

router.register(r"river-ravi", ListRiverRaviView, basename="river-ravi")
router.register(r"river-ravi/create", CreateRiverRaviView, basename="create-river-ravi")
router.register(r"river-ravi/update", UpdateRiverRaviView, basename="update-river-ravi")
router.register(r"river-ravi/delete", DeleteRiverRaviView, basename="delete-river-ravi")

router.register(r"ruda-jurisdiction", ListRudaJurisdictionView, basename="ruda-jurisdiction")
router.register(r"ruda-jurisdiction/create", CreateRudaJurisdictionView, basename="create-ruda-jurisdiction")
router.register(r"ruda-jurisdiction/update", UpdateRudaJurisdictionView, basename="update-ruda-jurisdiction")
router.register(r"ruda-jurisdiction/delete", DeleteRudaJurisdictionView, basename="delete-ruda-jurisdiction")

router.register(r"city-level-service-points", ListCityLevelServicePointsView, basename="city-level-service-points")
router.register(r"city-level-service-points/create", CreateCityLevelServicePointsView, basename="create-city-level-service-points")
router.register(r"city-level-service-points/update", UpdateCityLevelServicePointsView, basename="update-city-level-service-points")
router.register(r"city-level-service-points/delete", DeleteCityLevelServicePointsView, basename="delete-city-level-service-points")

# ------------------------------ MP Principle Zoing Notified Views ------------------------------
router.register(r"mp-principle-zoing-notified", ListMPPrincipleZoingNotifiedView, basename="mp-principle-zoing-notified")
router.register(r"mp-principle-zoing-notified/create", CreateMPPrincipleZoingNotifiedView, basename="create-mp-principle-zoing-notified")
router.register(r"mp-principle-zoing-notified/update", UpdateMPPrincipleZoingNotifiedView, basename="update-mp-principle-zoing-notified")
router.register(r"mp-principle-zoing-notified/delete", DeleteMPPrincipleZoingNotifiedView, basename="delete-mp-principle-zoing-notified")

router.register(r"mp-principle-zoning", ListMpPrincipleZoningView, basename="mp-principle-zoning")
router.register(r"mp-principle-zoning/create", CreateMpPrincipleZoningView, basename="create-mp-principle-zoning")
router.register(r"mp-principle-zoning/update", UpdateMpPrincipleZoningView, basename="update-mp-principle-zoning")
router.register(r"mp-principle-zoning/delete", DeleteMpPrincipleZoningView, basename="delete-mp-principle-zoning")

router.register(r"existing-forest", ListExistingForestView, basename="existing-forest")
router.register(r"existing-forest/create", CreateExistingForestView, basename="create-existing-forest")
router.register(r"existing-forest/update", UpdateExistingForestView, basename="update-existing-forest")
router.register(r"existing-forest/delete", DeleteExistingForestView, basename="delete-existing-forest")

router.register(r"ruda-planning-boundary", ListRudaPlanningBoundaryView, basename="ruda-planning-boundary")
router.register(r"ruda-planning-boundary/create", CreateRudaPlanningBoundaryView, basename="create-ruda-planning-boundary")
router.register(r"ruda-planning-boundary/update", UpdateRudaPlanningBoundaryView, basename="update-ruda-planning-boundary")
router.register(r"ruda-planning-boundary/delete", DeleteRudaPlanningBoundaryView, basename="delete-ruda-planning-boundary")

router.register(r"proposed-road-network", ListProposedRoadNetworkView, basename="proposed-road-network")
router.register(r"proposed-road-network/create", CreateProposedRoadNetworkView, basename="create-proposed-road-network")
router.register(r"proposed-road-network/update", UpdateProposedRoadNetworkView, basename="update-proposed-road-network")
router.register(r"proposed-road-network/delete", DeleteProposedRoadNetworkView, basename="delete-proposed-road-network")

router.register(r"phs-ppp-schemes", ListPHSPPPSchemeView, basename="phs-ppp-schemes",)
router.register(r"phs-ppp-schemes/create", CreatePHSPPPSchemeView, basename="create-phs-ppp-schemes",)
router.register(r"phs-ppp-schemes/update", UpdatePHSPPPSchemeView, basename="update-phs-ppp-schemes",)
router.register(r"phs-ppp-schemes/delete", DeletePHSPPPSchemeView, basename="delete-phs-ppp-schemes",)

router.register(r"forest-boundary", ListForestBoundaryView, basename="forest-boundary",)
router.register(r"forest-boundary/create", CreateForestBoundaryView, basename="create-forest-boundary",)
router.register(r"forest-boundary/update", UpdateForestBoundaryView, basename="update-forest-boundary",)
router.register(r"forest-boundary/delete", DeleteForestBoundaryView, basename="delete-forest-boundary",)

router.register(r"existing-drains", ListExistingDrainView, basename="existing-drains",)
router.register(r"existing-drains/create",CreateExistingDrainView, basename="create-existing-drains",)
router.register(r"existing-drains/update", UpdateExistingDrainView, basename="update-existing-drains",)
router.register(r"existing-drains/delete", DeleteExistingDrainView, basename="delete-existing-drains",)


# --------------------------------------------------------
# KLM to Saggian Road - Masterplan CRUD
# --------------------------------------------------------

router.register(
    r"klm-to-saggian",
    ListKlmToSaggianView,
    basename="klm-to-saggian"
)

router.register(
    r"klm-to-saggian/create",
    CreateKlmToSaggianView,
    basename="create-klm-to-saggian"
)

router.register(
    r"klm-to-saggian/update",
    UpdateKlmToSaggianView,
    basename="update-klm-to-saggian"
)

router.register(
    r"klm-to-saggian/delete",
    DeleteKlmToSaggianView,
    basename="delete-klm-to-saggian"
)


# ------------------------------ Proposed Roads Views ------------------------------
# DB table: public.ruda_proposed_road
router.register(r"proposed-road", ListProposedRoadView, basename="proposed-road")
router.register(r"proposed-road/create", CreateProposedRoadView, basename="create-proposed-road")
router.register(r"proposed-road/update", UpdateProposedRoadView, basename="update-proposed-road")
router.register(r"proposed-road/delete", DeleteProposedRoadView, basename="delete-proposed-road")

# ------------------------------ Imported Land Table Views ------------------------------
router.register(r"stateland", ListStateLandView, basename="stateland")
router.register(r"stateland/create", CreateStateLandView, basename="create-stateland")
router.register(r"stateland/update", UpdateStateLandView, basename="update-stateland")
router.register(r"stateland/delete", DeleteStateLandView, basename="delete-stateland")

router.register(r"rtwalignment", ListRtwAlignmentView, basename="rtwalignment")
router.register(r"rtwalignment/create", CreateRtwAlignmentView, basename="create-rtwalignment")
router.register(r"rtwalignment/update", UpdateRtwAlignmentView, basename="update-rtwalignment")
router.register(r"rtwalignment/delete", DeleteRtwAlignmentView, basename="delete-rtwalignment")

router.register(r"possessionland", ListPossessionLandView, basename="possessionland")
router.register(r"possessionland/create", CreatePossessionLandView, basename="create-possessionland")
router.register(r"possessionland/update", UpdatePossessionLandView, basename="update-possessionland")
router.register(r"possessionland/delete", DeletePossessionLandView, basename="delete-possessionland")

router.register(r"awardedland", ListAwardedLandView, basename="awardedland")
router.register(r"awardedland/create", CreateAwardedLandView, basename="create-awardedland")
router.register(r"awardedland/update", UpdateAwardedLandView, basename="update-awardedland")
router.register(r"awardedland/delete", DeleteAwardedLandView, basename="delete-awardedland")

router.register(r"rtwpackage", ListRtwPackageView, basename="rtwpackage")
router.register(r"rtwpackage/create", CreateRtwPackageView, basename="create-rtwpackage")
router.register(r"rtwpackage/update", UpdateRtwPackageView, basename="update-rtwpackage")
router.register(r"rtwpackage/delete", DeleteRtwPackageView, basename="delete-rtwpackage")

router.register(r"swtp-site", ListSWTPSiteView, basename="swtp-site",)
router.register(r"swtp-site/create", CreateSWTPSiteView, basename="create-swtp-site",)
router.register(r"swtp-site/update", UpdateSWTPSiteView, basename="update-swtp-site",)
router.register(r"swtp-site/delete", DeleteSWTPSiteView, basename="delete-swtp-site",)

router.register(r"wwtp-sites", ListWWTPSitesView, basename="wwtp-sites",)
router.register(r"wwtp-sites/create", CreateWWTPSitesView, basename="create-wwtp-sites",)
router.register(r"wwtp-sites/update", UpdateWWTPSitesView, basename="update-wwtp-sites",)
router.register(r"wwtp-sites/delete", DeleteWWTPSitesView, basename="delete-wwtp-sites",)

# ------------------------------ RUDA Notified Phases Boundary Views ------------------------------
router.register(r"ruda-notified-phases-boundary", ListRudaNotifiedPhasesBoundaryView, basename="ruda-notified-phases-boundary",)
router.register(r"ruda-notified-phases-boundary/create", CreateRudaNotifiedPhasesBoundaryView, basename="create-ruda-notified-phases-boundary",)
router.register(r"ruda-notified-phases-boundary/update", UpdateRudaNotifiedPhasesBoundaryView,basename="update-ruda-notified-phases-boundary",)
router.register(r"ruda-notified-phases-boundary/delete", DeleteRudaNotifiedPhasesBoundaryView, basename="delete-ruda-notified-phases-boundary",)

router.register(r"lahore-transportation-roads", ListLahoreTransportationRoadView, basename="lahore-transportation-roads",)
router.register(r"lahore-transportation-roads/create", CreateLahoreTransportationRoadView, basename="create-lahore-transportation-road",)
router.register(r"lahore-transportation-roads/update", UpdateLahoreTransportationRoadView, basename="update-lahore-transportation-road",)
router.register(r"lahore-transportation-roads/delete", DeleteLahoreTransportationRoadView, basename="delete-lahore-transportation-road",)


router.register(r"floodextent", ListFloodExtentView, basename="floodextent")
router.register(r"floodextent/create", CreateFloodExtentView, basename="create-floodextent")
router.register(r"floodextent/update", UpdateFloodExtentView, basename="update-floodextent")
router.register(r"floodextent/delete", DeleteFloodExtentView, basename="delete-floodextent")

# ------------------------------ Flood Extent Scenarios Views ------------------------------
router.register(r"floodextentscenarios", ListFloodExtentScenariosView, basename="floodextentscenarios")
router.register(r"floodextentscenarios/create", CreateFloodExtentScenariosView, basename="create-floodextentscenarios")
router.register(r"floodextentscenarios/update", UpdateFloodExtentScenariosView, basename="update-floodextentscenarios")
router.register(r"floodextentscenarios/delete", DeleteFloodExtentScenariosView, basename="delete-floodextentscenarios")


# ------------------------------ Illegal Housing Scheme Views ------------------------------
router.register(r"illegal-housing-schemes", ListIllegalHousingSchemeView, basename="illegal-housing-schemes")
router.register(r"illegal-housing-schemes/create", CreateIllegalHousingSchemeView, basename="create-illegal-housing-schemes")
router.register(r"illegal-housing-schemes/update", UpdateIllegalHousingSchemeView, basename="update-illegal-housing-schemes")
router.register(r"illegal-housing-schemes/delete", DeleteIllegalHousingSchemeView, basename="delete-illegal-housing-schemes")

router.register(r"sw-line", ListSWLineView, basename="sw-line")
router.register(r"sw-line/create", CreateSWLineView, basename="create-sw-line")
router.register(r"sw-line/update", UpdateSWLineView, basename="update-sw-line")
router.register(r"sw-line/delete", DeleteSWLineView, basename="delete-sw-line")

urlpatterns = [
    path('admin/', admin.site.urls),

    # Custom plot-khasra intersection API.
    # Keep this BEFORE router.urls so DRF router does not try to resolve this as a plot detail route.
    path(
        'api/plot/<int:plot_gid>/intersecting-khasras/',
        PlotIntersectingKhasrasAPIView.as_view(),
        name='plot-intersecting-khasras',
    ),

    # Backup route in case this urls.py is included under /api/ from the project urls.
    # If this file is the project root urls.py, it will also expose:
    # http://localhost:8000/plot/<gid>/intersecting-khasras/
    path(
        'plot/<int:plot_gid>/intersecting-khasras/',
        PlotIntersectingKhasrasAPIView.as_view(),
        name='plot-intersecting-khasras-no-api-prefix',
    ),

    path('api/', include(router.urls)),

    path("import/district/", import_district_shapefile),
    path("import/tehsil/", import_tehsil_shapefile),
    path("import/mauza/", import_mauza_shapefile),
    path("import/khasra/", import_khasra_shapefile),

    # Admin ZIP shapefile imports for existing GIS tables.
    path("import/square/", import_square_shapefile),
    path("import/acre/", import_acre_shapefile),
    path("import/trijunction/", import_trijunction_shapefile),
    path("import/fieldpoints/", import_fieldpoints_shapefile),

    path("import/project-boundary/", import_projectboundary_shapefile),
    path("import/block-boundary/", import_blockboundary_shapefile),
    path("import/masterplanplotdata/", import_masterplanplotdata_shapefile),
    path("import/sewerlines/", import_sewerlines_shapefile),
    path("import/sewerpoints/", import_sewerpoints_shapefile),
    path("import/spotlevel/", import_spotlevel_shapefile),
    path("import/watersupplylines/", import_watersupplylines_shapefile),
    path("import/watersupplypoints/", import_watersupplypoints_shapefile),

    path(
        "plot-options/",
        PlotOptionsView.as_view(),
        name="plot-options"
    ),
    path('', include(router.urls)),
]
