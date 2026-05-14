const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  sendStartParsing: (path, params) => ipcRenderer.send('start-parsing', path, params),
  onNewBatch: (callback) => ipcRenderer.on('genes-batch', (event, data) => callback(data)),
  onParsingState: (callback) => ipcRenderer.on('parsing-status', (event, data) => callback(data)),
  getFilePath: (file) => webUtils.getPathForFile(file),
  onGenomeLength: (callback) => ipcRenderer.on('genome-length', (event, data) => callback(data)),
  onSelectedFile: (callback) => ipcRenderer.on('selected-file', (event, path) => callback(path)),
  openImportFileDialog: () => ipcRenderer.invoke('open-import-file-dialog'),
  updateActiveTab: (index) => ipcRenderer.send('set-active-tab-index', index),
  sendStartPlasmidParsing: (filePath, params) => { ipcRenderer.send('start-plasmid-parsing', filePath, params) },
  onNewPlasmidBatch: (callback) => ipcRenderer.on('plasmid-batch', (event, data) => callback(data)),
  countFileLines: (filePath) => ipcRenderer.invoke('count-file-lines', filePath),
  sendApplyPlasmidFilter: (filePath, minPercent, maxPercent, requestId) => ipcRenderer.send('apply-plasmid-filter', filePath, minPercent, maxPercent, requestId),
  sendApplyLengthFilter: (filePath, minLen, maxLen, requestId) => ipcRenderer.send('apply-length-filter', filePath, minLen, maxLen, requestId),
  onPlasmidFilterRegions: (callback) => ipcRenderer.on('plasmid-filter-regions', (event, data) => callback(data)),
  sendClearPlasmidFilter: () => ipcRenderer.send('clear-plasmid-filter'),
  findGeneByLocusTag: (filePath, locusTag) =>
    ipcRenderer.invoke('find-gene-by-locus-tag', filePath, locusTag),
  getGenesInRegions: (filePath, regions, plasmidFilePath) =>
    ipcRenderer.invoke('get-genes-in-regions', filePath, regions, plasmidFilePath),
  onDownloadProgress: (callback) => ipcRenderer.on('download-progress', (event, data) => callback(data)),
  saveTsvFile: (content, defaultFilename) => ipcRenderer.invoke('save-tsv-file', content, defaultFilename),
});