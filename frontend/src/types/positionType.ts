import type { geneReaderService } from "@/services/geneReaderService";
import type { Gene } from "./geneType";

export interface Position{
    min: number;
    max: number;
    zoom: number;
}

export interface TabState{
    id: string;
    min: number;
    max: number;
    zoom: number;
    selectedGene: Gene | null;
    filePath: string | null;
    name: string;
    reader: any;
    isCombined: boolean;
    plasmidDataReader?: any;
}

export interface tabUpdate{
    min: number;
    max: number;
    zoom: number;
    selectedGene: Gene | null;
}

export interface tick{
    tickPose: number;
    isComplement: boolean;
    tickPoseOnScale: number;
}