export interface IElectronAPI {
    getFilePath: (file: File) => string;
    sendStartParsing: (path: string, params: { min: number; max: number; requestId: number; tabIndex: number }) => void;
    onNewBatch: (callback: (data: { genes: any[], requestId: number }) => void) => void;
    onParsingState: (callback: (data: { state: string, requestId: number }) => void) => void;
    onGenomeLength: (callback: (data: { length: number, requestId: number, activeTab: number }) => void) => void;
    onSelectedFile: (callback: (filePath: string) => void) => void;
    updateActiveTab: (index: number) => void;
    sendStartPlasmidParsing: (filePath: string, params: {min: number; max: number; requestId: number}) => void;
}

declare global {
    interface Window {
        electronAPI: IElectronAPI;
    }
}