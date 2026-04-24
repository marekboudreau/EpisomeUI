export interface Gene{
    isComplement: boolean;
    firstNucleoid: number;
    lastNucleoid: number;
    type: string;
    name: string;
    locusTag: string;
    product: string;
    protein: string;
    translation: string;
}

export interface PlasmidData {
    nucleoid: number;
    percent: number;
}

export interface PlasmidRegion {
    start: number;
    end: number;
}