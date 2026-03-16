export interface IElectronAPI {
    getFilePath: (file: File) => string;
    sendStartParsing: (path: string) => void;
    onNewBatch: (callback: (batch: any[]) => void) => void;
}

declare global {
    interface Window {
        electronAPI: IElectronAPI;
    }
}