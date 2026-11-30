"""Source registry: one module per source (PLAN §4.2), keyed by source id."""

from ozciv.sources.a1_sa3_boundaries import Sa3Boundaries
from ozciv.sources.a2_sa3_allocation import Sa3Allocation
from ozciv.sources.a3_mesh_blocks import MeshBlocks
from ozciv.sources.a4_census_gcp import CensusGcp
from ozciv.sources.a5_census_wpp import CensusWpp
from ozciv.sources.a6_data_by_region import DataByRegion
from ozciv.sources.a7_regional_population import RegionalPopulation
from ozciv.sources.a8_personal_income import PersonalIncome
from ozciv.sources.b1_operating_mines import OperatingMines
from ozciv.sources.b2_power_stations import PowerStations
from ozciv.sources.b6_cyclone_tracks import CycloneTracks
from ozciv.sources.b7_disaster_declarations import DisasterDeclarations
from ozciv.sources.b8_fire_extent import FireExtent
from ozciv.sources.b9_etopo_elevation import EtopoElevation
from ozciv.sources.b9_forests import Forests
from ozciv.sources.b9_koppen_climate import KoppenClimate
from ozciv.sources.b10_agricultural_value import AgriculturalValue
from ozciv.sources.base import Download, Source

SOURCES: dict[str, type[Source]] = {
    s.id: s
    for s in (
        Sa3Boundaries,
        Sa3Allocation,
        MeshBlocks,
        CensusGcp,
        CensusWpp,
        DataByRegion,
        RegionalPopulation,
        PersonalIncome,
        OperatingMines,
        PowerStations,
        CycloneTracks,
        DisasterDeclarations,
        FireExtent,
        EtopoElevation,
        KoppenClimate,
        Forests,
        AgriculturalValue,
    )
}

__all__ = ["SOURCES", "Download", "Source"]
