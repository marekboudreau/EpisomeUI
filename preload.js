const { contextBridge, ipcRenderer, webUtils} = require('electron');
 
contextBridge.exposeInMainWorld('electronAPI', {
   getGenesFromFile: (filePath) => ipcRenderer.invoke('geneReaderService:getGenesFromFile', filePath),
   getFilePath: (file) => webUtils.getPathForFile(file)
});