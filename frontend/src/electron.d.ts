import type { Gene } from './types/geneType';

export interface IElectronAPI {
    getFilePath: (file: File) => string;
    sendStartParsing: (path: string, params: { min: number; max: number; requestId: number; tabIndex: number; filterRegions?: readonly { start: number, end: number }[] }) => void;
    onNewBatch: (callback: (data: { genes: any[], requestId: number }) => void) => void;
    onParsingState: (callback: (data: { state: string, requestId: number }) => void) => void;
    onGenomeLength: (callback: (data: { length: number, requestId: number, activeTab: number }) => void) => void;
    onSelectedFile: (callback: (filePath: string) => void) => void;
    openImportFileDialog: () => Promise<void>;
    updateActiveTab: (index: number) => void;
    sendStartPlasmidParsing: (filePath: string, params: { min: number; max: number; requestId: number; step: number }) => void;
    onNewPlasmidBatch: (callback: (data: { items: any[], requestId: number }) => void) => void;
    countFileLines: (filePath: string) => Promise<number>;
    sendApplyPlasmidFilter: (filePath: string, minPercent: number | null, maxPercent: number | null, requestId: number) => void;
    sendApplyLengthFilter: (filePath: string, minLen: number | null, maxLen: number | null, requestId: number) => void;
    onPlasmidFilterRegions: (callback: (data: { regions: readonly { start: number, end: number }[], requestId: number }) => void) => void;
    sendClearPlasmidFilter: () => void;
    findGeneByLocusTag: (filePath: string, locusTag: string) => Promise<Gene | null>;
    getGenesInRegions: (filePath: string, regions: readonly any[], plasmidFilePath?: string) => Promise<any[]>;
    onDownloadProgress: (callback: (data: { progress: number }) => void) => void;
    saveTsvFile: (content: string, defaultFilename: string) => Promise<{ saved: boolean, filePath?: string }>;
}

declare global {
    interface Window {
        electronAPI: IElectronAPI;
    }
}