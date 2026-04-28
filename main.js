const { app, BrowserWindow, ipcMain, Menu, dialog } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const waitOn = require('wait-on');
const fs = require('fs');
const readline = require('readline');

import { geneReaderService } from './frontend/src/services/geneReaderService.ts';
import { INITIAL_GENE_RANGE } from './frontend/src/constants.ts';

const MIN_BUFFER = 10000;

let win;
let pythonProcess = null;
let vueProcess = null;
let currentAbortController = null;
let lastProcessedFilePath = null;

let currentVisibleTabIndex = 0;
ipcMain.on('set-active-tab-index', (event, index) => {
  currentVisibleTabIndex = index;
});

const isMac = process.platform === 'darwin';

const template = [
  ...(isMac ? [{ role: 'appMenu' }] : []),
  {
    label: 'File',
    submenu: [
      {
        label: 'Import file...',
        accelerator: 'CmdOrCtrl+O',
        click: async () => {
          const { canceled, filePaths } = await dialog.showOpenDialog(win, {
            properties: ['openFile'],
            filters: [
              { name: 'GenoBank Files', extensions: ['gbff', 'gff3', 'gbk'] },
              { name: 'All Files', extensions: ['*'] }
            ]
          });

          if (!canceled && filePaths.length > 0) {
            win.webContents.send('selected-file', filePaths[0]);
          }
        }
      },
      { type: 'separator' },
      { role: isMac ? 'close' : 'quit', label: 'Quitter' }
    ]
  },
  {
    label: 'Edit',
    submenu: [
      { role: 'copy' },
      { role: 'paste' },
      { role: 'selectAll' }
    ]
  }
];

const menu = Menu.buildFromTemplate(template);
Menu.setApplicationMenu(menu);

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      sandbox: false,
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  const isWindows = process.platform === 'win32';
  vueProcess = isWindows
    ? spawn('cmd', ['/c', 'npx', 'vite', 'frontend', '--config', 'frontend/vite.config.ts'], { shell: false })
    : spawn('npx', ['vite', 'frontend', '--config', 'frontend/vite.config.ts'], { shell: false });

  // Vérifie si un gene chevauche au moins une région filtrée (recherche binaire)
  function geneOverlapsRegions(geneStart, geneEnd, regions) {
    if (!regions || regions.length === 0) return true; // pas de filtre = tout passe

    let lo = 0, hi = regions.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >>> 1;
      const region = regions[mid];
      if (geneEnd < region.start) {
        hi = mid - 1;
      } else if (geneStart > region.end) {
        lo = mid + 1;
      } else {
        return true; // chevauchement trouvé
      }
    }
    return false;
  }

  ipcMain.on('start-parsing', (event, filePath, params) => { //est appellé au start de de geneReaderService
    //faire une gestion de l'id unique pour ne pas overloader la ram ou qqc et une autre gestion did unique a cahque tab
    const tabIndex = params.tabIndex
    if (tabIndex !== currentVisibleTabIndex) return

    currentAbortController = new AbortController();
    const { signal } = currentAbortController;

    //recupere les parametres
    const requestId = params?.requestId ?? 0;
    const min = params?.min ?? 0;
    const max = params?.max ?? 5000;
    const dynamicBuffer = Math.max(MIN_BUFFER, Math.round((max - min) / 2));
    const filterRegions = params?.filterRegions ?? null;

    require('fs').writeFileSync(require('path').join(__dirname, 'debug_params.json'), JSON.stringify({ receivedFilterRegions: filterRegions }, null, 2));

    //lecture du fichier (+injection de signal qui permet d'arreter la lecture)
    const stream = fs.createReadStream(filePath, { signal });
    const rl = readline.createInterface({
      input: stream,
      crlfDelay: Infinity
    })

    //arrete la lecture de fichier correctement si onabort est appelle
    signal.onabort = () => {
      rl.close();
      stream.destroy();
    };

    let batch = []
    let currentGene = null;

    const isNewFile = filePath !== lastProcessedFilePath
    if (isNewFile) {
      lastProcessedFilePath = filePath
    }
    let totalGenomLengthFound = false;

    //a chaque lignes lues dans le stream plus haut
    rl.on('line', (line) => {
      //si c'est la premiere fois que le fichier est lue, set la taille total du genome et initialise la position (classe setTotalGenomeLength dans useNavigation)
      if (!totalGenomLengthFound && isNewFile) {
        const length = geneReaderService.getTotalLength(line);
        if (length !== null) {
          event.reply('genome-length', { length, requestId, activeTab: currentVisibleTabIndex });
          totalGenomLengthFound = true;
        }
      }

      const newGene = geneReaderService.parseLine(line);//transforme la ligne en gene (c'est plus qu'une ligne, c'est toutes les informations d'un gene)
      if (newGene) {
        //empeche les genes qui sont en double mais qu'un des deux est cds d'apparaitre deux fois
        if (currentGene && currentGene.firstNucleoid === newGene.firstNucleoid && currentGene.lastNucleoid === newGene.lastNucleoid) {
          if (newGene.type === 'cds') currentGene.type = 'cds';
          return;
        }

        //si le gene  precedant entre dans ce qui est visible, l'ajouter a la batche. la batche sera envoye a 100 genes
        if (currentGene) {
          if (currentGene.lastNucleoid >= min - dynamicBuffer) {
            // Filtre par régions plasmidiques si actif
            const passesFilter = geneOverlapsRegions(currentGene.firstNucleoid, currentGene.lastNucleoid, filterRegions);
            if (passesFilter) {
              batch.push(currentGene);
              if (batch.length >= 100) {
                event.reply('genes-batch', { genes: batch, requestId: requestId });
                batch = [];
              }
            }
          }
        }

        //arreter tout si le gene actuelle depasse ce qui est a l'ecran (+ le buffer)
        if (newGene.firstNucleoid > max + dynamicBuffer) {
          currentGene = null;
          rl.close();
          stream.destroy();
          return;
        }

        currentGene = newGene;
        return;
      }


    });

    //gestion d'arret de la lecture du fichier 
    rl.on('close', () => {
      if (signal.aborted) return;
      if (currentGene && currentGene.lastNucleoid >= min - dynamicBuffer) {
        const passesFilter = geneOverlapsRegions(currentGene.firstNucleoid, currentGene.lastNucleoid, filterRegions);
        if (passesFilter) {
          batch.push(currentGene);
        }
      }

      if (batch.length > 0) event.reply('genes-batch', { genes: batch, requestId: requestId });
      event.reply('parsing-status', { state: 'finished', requestId: requestId });
    });


    rl.on('error', (err) => {
      if (err.name === 'AbortError') return;
    });
  })

  //GESTION DE LECTURE DE PLASMID DATA
  const fs = require('fs');
  const countLines = (filePath) => {
    return new Promise((resolve, reject) => {
      let count = 0;
      fs.createReadStream(filePath)
        .on('data', (chunk) => {
          for (let i = 0; i < chunk.length; ++i) if (chunk[i] === 10) count++;
        })
        .on('end', () => resolve(count))
        .on('error', reject);
    });
  };
  ipcMain.handle('count-file-lines', async (event, filePath) => {
    return await countLines(filePath);
  });

  const activePlasmidRequests = new Map(); // Track current request per file
  const plasmidFileCaches = new Map(); // Cache per file: { data: [{nucleoid, percent}], isFullyParsed, lastParsedPosition, emitter }


  ipcMain.on('start-plasmid-parsing', (event, filePath, params) => {
    const { min, max, requestId, step, readerId } = params;
    const dynamicBuffer = Math.max(MIN_BUFFER, Math.round((max - min) / 2));

    // Register active request per reader (tab instance)
    activePlasmidRequests.set(readerId, { requestId });

    let cache = plasmidFileCaches.get(filePath);
    if (!cache) {
        cache = {
            data: [],
            lastParsedPosition: -1,
            isFullyParsed: false,
            emitter: new (require('events').EventEmitter)()
        };
        plasmidFileCaches.set(filePath, cache);

        // Start background parsing
        const stream = fs.createReadStream(filePath);
        const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });
        
        let linesParsed = 0;
        rl.on('line', (line) => {
            const parts = line.trim().split(/\s+/);
            if (parts.length < 5) return;
            const position = parseInt(parts[0], 10);
            
            cache.data.push({ nucleoid: position, percent: Number(parts[1]) });
            cache.lastParsedPosition = position;
            
            linesParsed++;
            if (linesParsed % 1000 === 0) {
                cache.emitter.emit('data');
            }
        });
        
        rl.on('close', () => {
            cache.isFullyParsed = true;
            cache.emitter.emit('end');
        });
    }

    const targetMin = min - dynamicBuffer;
    const targetMax = max + dynamicBuffer;
    
    let currentIndex = 0;
    let batch = [];
    let stepCount = step;
    let sentBatches = 0;

    // Finds start index in cache.data using binary search for performance
    let low = 0;
    let high = cache.data.length - 1;
    while (low <= high) {
        const mid = (low + high) >>> 1;
        if (cache.data[mid].nucleoid < targetMin) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    currentIndex = low;

    const processAvailable = () => {
        const currentReq = activePlasmidRequests.get(readerId);
        if (!currentReq || currentReq.requestId !== requestId) {
            return true; // Aborted, consider finished to stop listening
        }

        while (currentIndex < cache.data.length) {
            const item = cache.data[currentIndex];
            currentIndex++;
            
            if (item.nucleoid < targetMin) continue;
            if (item.nucleoid > targetMax) {
                if (batch.length > 0) {
                    event.reply('plasmid-batch', { items: batch, requestId });
                    sentBatches++;
                } else if (sentBatches === 0 && batch.length === 0) { // sending empty batch if nothing matched 
                    event.reply('plasmid-batch', { items: [], requestId });
                    sentBatches++;
                }
                return true; // Reached targetMax
            }
            
            stepCount++;
            if (stepCount >= step) {
                batch.push(item);
                stepCount = 0;
                if (batch.length >= 500) {
                    event.reply('plasmid-batch', { items: batch, requestId });
                    sentBatches++;
                    batch = [];
                }
            }
        }
        return false; // Need more data
    };

    if (processAvailable()) return;

    if (cache.isFullyParsed) {
        if (batch.length > 0) {
            event.reply('plasmid-batch', { items: batch, requestId });
            sentBatches++;
        } else if (sentBatches === 0) {
            event.reply('plasmid-batch', { items: [], requestId });
            sentBatches++;
        }
        return;
    }

    const onData = () => {
        if (processAvailable()) cleanup();
    };
    const onEnd = () => {
        processAvailable();
        if (batch.length > 0) {
            event.reply('plasmid-batch', { items: batch, requestId });
            sentBatches++;
        }
        else if (sentBatches === 0) {
            event.reply('plasmid-batch', { items: [], requestId });
            sentBatches++;
        }
        cleanup();
    };
    
    const cleanup = () => {
        cache.emitter.off('data', onData);
        cache.emitter.off('end', onEnd);
    };

    cache.emitter.on('data', onData);
    cache.emitter.on('end', onEnd);
  });

  //GESTION DU FILTRE PLASMIDIQUE PAR POURCENTAGE
  //Scanne le fichier plasmid en streaming, construit des intervalles contigus où percent >= seuil
  const REGION_MERGE_GAP = 500;

  ipcMain.on('apply-plasmid-filter', (event, filePath, minPercent, requestId) => {
    let cache = plasmidFileCaches.get(filePath);
    
    // Si pas de cache, on retourne vide car le cache devrait être initialisé par start-plasmid-parsing
    if (!cache) {
        event.reply('plasmid-filter-regions', { regions: [], requestId });
        return;
    }

    const processFilter = () => {
        const regions = [];
        let currentRegion = null;

        for (const item of cache.data) {
            const position = item.nucleoid;
            const percent = item.percent;

            if (percent >= minPercent) {
                if (currentRegion === null) {
                    currentRegion = { start: position, end: position };
                } else if (position - currentRegion.end <= REGION_MERGE_GAP) {
                    currentRegion.end = position;
                } else {
                    regions.push(currentRegion);
                    currentRegion = { start: position, end: position };
                }
            } else {
                if (currentRegion !== null && position - currentRegion.end > REGION_MERGE_GAP) {
                    regions.push(currentRegion);
                    currentRegion = null;
                }
            }
        }

        if (currentRegion !== null) {
            regions.push(currentRegion);
        }
        
        require('fs').writeFileSync(require('path').join(__dirname, 'debug_regions.json'), JSON.stringify({ filePath, minPercent, regions: regions.slice(0, 100), totalRegions: regions.length }, null, 2));
        event.reply('plasmid-filter-regions', { regions, requestId });
    };

    if (cache.isFullyParsed) {
        processFilter();
    } else {
        const onEnd = () => {
            processFilter();
            cache.emitter.off('end', onEnd);
        };
        cache.emitter.on('end', onEnd);
    }
  });

  ipcMain.on('clear-plasmid-filter', () => {
  });

  ipcMain.on('clear-service-state', () => {
    lastProcessedFilePath = null;
    activePlasmidRequests.clear();
    plasmidFileCaches.clear();
  });

  const pythonPath = isWindows
    ? path.join(__dirname, 'backend', '.venv', 'Scripts', 'python.exe')
    : path.join(__dirname, 'backend', '.venv', 'bin', 'python3');
  const scriptPath = path.join(__dirname, 'backend', 'main.py');
  pythonProcess = spawn(pythonPath, [scriptPath]);

  waitOn({ resources: ['http://127.0.0.1:5173'] }).then(() => {
    win.loadURL('http://127.0.0.1:5173');
    win.webContents.openDevTools()
  }).catch(err => console.error("Erreur waitOn:", err));;
}
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (pythonProcess) pythonProcess.kill();
  if (vueProcess) vueProcess.kill();
  app.quit();
});