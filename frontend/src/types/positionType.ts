import type { geneReaderService } from "@/services/geneReaderService";
import type { plasmidReaderService } from "@/services/plasmidReaderService";
import type { Gene, PlasmidRegion } from "./geneType";
import type { Raw } from "vue";

export interface Position {
    min: number;
    max: number;
    zoom: number;
}

export interface TabState {
    id: string;
    min: number;
    max: number;
    zoom: number;
    selectedGene: Gene | null;
    filePath: string | null;
    name: string;
    reader: Raw<geneReaderService>;
    isCombined: boolean;
    plasmidDataReader?: Raw<plasmidReaderService>;
    plasmidFilterPercent: number | null;
    plasmidFilterMaxPercent: number | null;
    plasmidFilterRegions: PlasmidRegion[];
    currentFilteredRegionIndex: number;
    lengthFilter: number | null;
    maxLengthFilter: number | null;
}

export interface tabUpdate {
    min: number;
    max: number;
    zoom: number;
    selectedGene: Gene | null;
}

export interface tick {
    tickPose: number;
    isComplement: boolean;
    tickPoseOnScale: number;
}