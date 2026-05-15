const { app, BrowserWindow, ipcMain, Menu, dialog } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const waitOn = require('wait-on');
const fs = require('fs');
const readline = require('readline');

import { geneReaderService } from './frontend/src/services/geneReaderService.ts';
import { INITIAL_GENE_RANGE } from './frontend/src/constants.ts';

function geneOverlapsRegions(start, end, regions) {
  if (!regions || regions.length === 0) return true;
  let low = 0, high = regions.length - 1;
  while (low <= high) {
    let mid = Math.floor((low + high) / 2);
    if (regions[mid].end < start) low = mid + 1;
    else if (regions[mid].start > end) high = mid - 1;
    else return true;
  }
  return false;
}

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

const importGeneBankFile = async () => {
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
};

ipcMain.handle('open-import-file-dialog', importGeneBankFile);

const template = [
  ...(isMac ? [{ role: 'appMenu' }] : []),
  {
    label: 'File',
    submenu: [
      {
        label: 'Import file...',
        accelerator: 'CmdOrCtrl+O',
        click: importGeneBankFile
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
  const isPackaged = app.isPackaged;

  if (!isPackaged) {
    vueProcess = isWindows
      ? spawn('cmd', ['/c', 'npx', 'vite', 'frontend', '--config', 'frontend/vite.config.ts'], { shell: false })
      : spawn('npx', ['vite', 'frontend', '--config', 'frontend/vite.config.ts'], { shell: false });
  }

  // Vérifie si un gene chevauche au moins une région filtrée (recherche binaire)
  function geneOverlapsRegions(geneStart, geneEnd, regions) {
    if (regions === null) return true; // pas de filtre = tout passe
    if (regions.length === 0) return false; // filtre actif mais aucune région ne correspond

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

  ipcMain.on('start-parsing', (event, filePath, params) => {
    const tabIndex = params.tabIndex
    if (tabIndex !== currentVisibleTabIndex) return

    if (currentAbortController) currentAbortController.abort();
    currentAbortController = new AbortController();
    const { signal } = currentAbortController;

    //recupere les parametres
    const requestId = params?.requestId ?? 0;
    const min = params?.min ?? 0;
    const max = params?.max ?? 5000;
    const filterRegions = params?.filterRegions ?? null;
    const lengthFilter = params?.lengthFilter ?? null;
    const maxLengthFilter = params?.maxLengthFilter ?? null;

    const buffer = Math.max(10000, Math.floor((max - min) / 2));

    if (!app.isPackaged) {
      require('fs').writeFileSync(require('path').join(__dirname, 'debug_params.json'), JSON.stringify({ receivedFilterRegions: filterRegions, lengthFilter }, null, 2));
    }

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
    let currentBlock = [];

    const isNewFile = filePath !== lastProcessedFilePath
    if (isNewFile) {
      lastProcessedFilePath = filePath
    }
    let totalGenomLengthFound = false;

    const sendBlockIfValid = (block) => {
      if (block.length === 0) return;

      const totalLength = block[block.length - 1].lastNucleoid - block[0].firstNucleoid;
      if (lengthFilter !== null && totalLength < lengthFilter) return;
      if (maxLengthFilter !== null && totalLength > maxLengthFilter) return;

      for (const gene of block) {
        batch.push(gene);
        if (batch.length >= 100) {
          event.reply('genes-batch', { genes: batch, requestId: requestId });
          batch = [];
        }
      }
    };

    //a chaque lignes lues dans le stream plus haut
    rl.on('line', (line) => {
      //si c'est la premiere fois que le fichier est lue, set la taille total du genome et initialise la position (classe setTotalGenomeLength dans useNavigation)
      if (!totalGenomLengthFound) {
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
          // parseLine attached lastGene to the discarded duplicate feature; keep it on the merged gene
          geneReaderService.setLastGeneForStreamingParse(currentGene);
          return;
        }

        if (currentGene) {
          const midpoint = (currentGene.firstNucleoid + currentGene.lastNucleoid) / 2;
          const passesFilter = geneOverlapsRegions(midpoint, midpoint, filterRegions);

          if (passesFilter) {
            if (currentBlock.length > 0) {
              const lastGeneInBlock = currentBlock[currentBlock.length - 1];
              // On considère contigu si le début du nouveau gène est <= fin du précédent + 1
              if (currentGene.firstNucleoid > lastGeneInBlock.lastNucleoid + 1) {
                sendBlockIfValid(currentBlock);
                currentBlock = [];
              }
            }
            currentBlock.push(currentGene);
          } else {
            sendBlockIfValid(currentBlock);
            currentBlock = [];
          }
        }

        //arreter tout si le gene actuelle depasse ce qui est a l'ecran (+ le buffer)
        // Attention : si on a un gène filtré par longueur, il pourrait finir loin après le max.
        // Mais ici on parle de "firstNucleoid" du gène courant.
        if (newGene.firstNucleoid > max + buffer) {
          sendBlockIfValid(currentBlock);
          currentBlock = [];
          currentGene = null;
          rl.close();
          stream.destroy();
          return;
        }

        currentGene = newGene;
        return;
      }

      if (currentGene) {
        const trimmed = line.trim();
        if (trimmed.startsWith('/gene='))
          currentGene.name = (currentGene.name || (trimmed.match(/"([^"]+)"/)?.[1] ?? ""));
        else if (trimmed.startsWith('/locus_tag='))
          currentGene.locusTag = (currentGene.locusTag || (trimmed.match(/"([^"]+)"/)?.[1] ?? ""));
        else if (trimmed.startsWith('/product='))
          currentGene.product = (currentGene.product || (trimmed.match(/"([^"]+)"/)?.[1] ?? ""));
        else if (trimmed.startsWith('/protein_id='))
          currentGene.protein = (currentGene.protein || (trimmed.match(/"([^"]+)"/)?.[1] ?? ""));
      }
    });

    rl.on('close', () => {
      if (signal.aborted) return;
      if (currentGene) {
        const midpoint = (currentGene.firstNucleoid + currentGene.lastNucleoid) / 2;
        const passesFilter = geneOverlapsRegions(midpoint, midpoint, filterRegions);
        if (passesFilter) {
          if (currentBlock.length > 0) {
            const lastGeneInBlock = currentBlock[currentBlock.length - 1];
            if (currentGene.firstNucleoid > lastGeneInBlock.lastNucleoid + 1) {
              sendBlockIfValid(currentBlock);
              currentBlock = [];
            }
          }
          currentBlock.push(currentGene);
        }
      }
      sendBlockIfValid(currentBlock);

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

  const activePlasmidStreams = new Map();
  const latestPlasmidRequestIds = new Map();
  const plasmidByteIndices = new Map(); // filePath -> [{ nucleoid, offset }]

  function getNearestOffset(filePath, targetNucleoid) {
    const index = plasmidByteIndices.get(filePath) || [{ nucleoid: 0, offset: 0 }];
    let best = index[0];
    for (let i = 0; i < index.length; i++) {
      if (index[i].nucleoid <= targetNucleoid) best = index[i];
      else break;
    }
    return best.offset;
  }

  ipcMain.on('start-plasmid-parsing', (event, filePath, params) => {
    const { min, max, requestId, step } = params;
    latestPlasmidRequestIds.set(filePath, requestId);

    setImmediate(() => {
      if (requestId !== latestPlasmidRequestIds.get(filePath)) return;

      const buffer = Math.max(10000, Math.floor((max - min) / 2));
      const existing = activePlasmidStreams.get(filePath);

      // On réutilise si c'est le même pas (step) et que le stream est déjà bien placé
      if (existing && existing.step === step) {
        existing.requestId = requestId;
        const hasStartInCache = existing.items.length > 0 && existing.items[0].nucleoid <= min - buffer;
        if (hasStartInCache) {
          existing.min = min;
          existing.max = max;
          existing.buffer = buffer;
          const reusable = existing.items.filter(item => item.nucleoid >= min - buffer && item.nucleoid <= max + buffer);
          event.reply('plasmid-batch', { items: reusable, requestId });
          return;
        }
      }

      if (existing) {
        existing.rl.removeAllListeners();
        existing.rl.close();
        existing.stream.destroy();
      }

      // OPTIMISATION : On saute directement au meilleur offset connu
      const startOffset = getNearestOffset(filePath, min - buffer);
      const stream = fs.createReadStream(filePath, { start: startOffset });
      const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

      let currentOffset = startOffset;
      const state = {
        rl,
        stream,
        requestId,
        min,
        max,
        buffer,
        step,
        items: [],
        batch: [],
        stepCount: step,
        cachedEnd: -1
      };
      activePlasmidStreams.set(filePath, state);

      rl.on('line', (line) => {
        const currentState = activePlasmidStreams.get(filePath);
        if (!currentState || currentState.rl !== rl) {
          rl.close();
          stream.destroy();
          return;
        }

        const lineByteLength = Buffer.byteLength(line, 'utf8') + 1; // +1 pour \n
        const parts = line.trim().split(/\s+/);
        if (parts.length >= 5) {
          const position = parseInt(parts[0], 10);

          // Indexation à la volée tous les 50000 nucléotides
          if (position % 50000 === 0) {
            let index = plasmidByteIndices.get(filePath);
            if (!index) {
              index = [{ nucleoid: 0, offset: 0 }];
              plasmidByteIndices.set(filePath, index);
            }
            if (position > index[index.length - 1].nucleoid) {
              index.push({ nucleoid: position, offset: currentOffset });
            }
          }

          if (position >= currentState.min - currentState.buffer && position <= currentState.max + currentState.buffer) {
            currentState.stepCount++;
            if (currentState.stepCount >= currentState.step) {
              currentState.stepCount = 0;
              const item = { nucleoid: position, percent: Number(parts[1]) };
              currentState.items.push(item);
              currentState.batch.push(item);

              if (currentState.batch.length >= 2000) {
                event.reply('plasmid-batch', { items: currentState.batch, requestId: currentState.requestId });
                currentState.batch = [];
              }
            }
          }

          if (position > currentState.max + currentState.buffer) {
            rl.close();
            stream.destroy();
            return;
          }
        }
        currentOffset += lineByteLength;
      });

      rl.on('close', () => {
        const currentState = activePlasmidStreams.get(filePath);
        if (currentState && currentState.rl === rl) {
          if (currentState.batch.length > 0) {
            event.reply('plasmid-batch', { items: currentState.batch, requestId: currentState.requestId });
          }
          activePlasmidStreams.delete(filePath);
        }
      });
    });
  });


  //GESTION DU FILTRE PLASMIDIQUE PAR POURCENTAGE
  //Scanne le fichier plasmid en streaming, construit des intervalles contigus où percent >= seuil
  const REGION_MERGE_GAP = 100;

  let plasmidFilterAbortController = null;

  ipcMain.on('apply-plasmid-filter', (event, filePath, minPercent, maxPercent, requestId) => {
    if (plasmidFilterAbortController) plasmidFilterAbortController.abort();
    plasmidFilterAbortController = new AbortController();
    const { signal } = plasmidFilterAbortController;

    const stream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
      input: stream,
      crlfDelay: Infinity,
      signal
    });

    const regions = [];
    let currentRegion = null;

    rl.on('line', (line) => {
      const parts = line.trim().split(/\s+/);
      if (parts.length < 5) return;

      const position = Number(parts[0]);
      const percent = Number(parts[1]);
      if (isNaN(position) || isNaN(percent)) return;

      const passesMin = minPercent === null ? true : percent >= minPercent;
      const passesMax = maxPercent === null ? true : percent <= maxPercent;

      if (passesMin && passesMax) {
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
    });

    rl.on('close', () => {
      if (currentRegion !== null) {
        regions.push(currentRegion);
      }
      if (!app.isPackaged) {
        require('fs').writeFileSync(require('path').join(__dirname, 'debug_regions.json'), JSON.stringify({ filePath, minPercent, regions: regions.slice(0, 100), totalRegions: regions.length }, null, 2));
      }
      event.reply('plasmid-filter-regions', { regions, requestId });
    });

    rl.on('error', (err) => {
      event.reply('plasmid-filter-regions', { regions: [], requestId });
    });
  });

  ipcMain.on('clear-plasmid-filter', () => {
  });

  ipcMain.on('apply-length-filter', (event, filePath, minLen, maxLen, requestId) => {
    const stream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
      input: stream,
      crlfDelay: Infinity
    });

    const regions = [];
    let currentBlock = [];

    const checkAndAddBlock = (block) => {
      if (block.length === 0) return;
      const totalLength = block[block.length - 1].lastNucleoid - block[0].firstNucleoid;
      const passesMin = minLen === null ? true : totalLength >= minLen;
      const passesMax = maxLen === null ? true : totalLength <= maxLen;

      if (passesMin && passesMax) {
        regions.push({ start: block[0].firstNucleoid, end: block[block.length - 1].lastNucleoid });
      }
    };

    let lastGene = null;

    rl.on('line', (line) => {
      const newGene = geneReaderService.parseLine(line);
      if (newGene) {
        if (lastGene && newGene.firstNucleoid === lastGene.firstNucleoid && newGene.lastNucleoid === lastGene.lastNucleoid) {
          return;
        }

        if (currentBlock.length > 0) {
          const lastInBlock = currentBlock[currentBlock.length - 1];
          if (newGene.firstNucleoid > lastInBlock.lastNucleoid + 1) {
            checkAndAddBlock(currentBlock);
            currentBlock = [];
          }
        }
        currentBlock.push(newGene);
        lastGene = newGene;
      }
    });

    rl.on('close', () => {
      checkAndAddBlock(currentBlock);
      event.reply('plasmid-filter-regions', { regions, requestId });
    });

    rl.on('error', () => {
      event.reply('plasmid-filter-regions', { regions: [], requestId });
    });
  });

  ipcMain.handle('find-gene-by-locus-tag', async (event, filePath, locusTag) => {
    const searchedLocusTag = (locusTag || '').trim().toLowerCase();
    if (!filePath || !searchedLocusTag) return null;

    const stream = fs.createReadStream(filePath);
    const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });
    let currentGene = null;

    const isMatchingGene = (gene) => gene?.locusTag?.trim().toLowerCase() === searchedLocusTag;

    for await (const line of rl) {
      const newGene = geneReaderService.parseLine(line);
      if (!newGene) continue;

      if (currentGene && currentGene.firstNucleoid === newGene.firstNucleoid && currentGene.lastNucleoid === newGene.lastNucleoid) {
        if (newGene.type === 'cds') currentGene.type = 'cds';
        geneReaderService.setLastGeneForStreamingParse(currentGene);
        continue;
      }

      if (isMatchingGene(currentGene)) {
        rl.close();
        stream.destroy();
        return { ...currentGene };
      }

      currentGene = newGene;
    }

    return isMatchingGene(currentGene) ? { ...currentGene } : null;
  });

  ipcMain.handle('get-genes-in-regions', async (event, filePath, regions, plasmidFilePath) => {
    const fileSize = fs.statSync(filePath).size;
    let bytesRead = 0;
    let lastProgressEmit = 0;

    const stream = fs.createReadStream(filePath);
    const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });
    const genes = [];
    let currentGene = null;

    for await (const line of rl) {
      bytesRead += Buffer.byteLength(line, 'utf8') + 1;
      const currentProgress = Math.round((bytesRead / fileSize) * 100);

      if (currentProgress > lastProgressEmit) {
        event.sender.send('download-progress', { progress: currentProgress });
        lastProgressEmit = currentProgress;
      }

      const newGene = geneReaderService.parseLine(line);
      if (newGene) {
        if (currentGene && currentGene.firstNucleoid === newGene.firstNucleoid && currentGene.lastNucleoid === newGene.lastNucleoid) {
          if (newGene.type === 'cds') currentGene.type = 'cds';
          geneReaderService.setLastGeneForStreamingParse(currentGene);
          continue;
        }

        if (currentGene) {
          const midpoint = Math.round((currentGene.firstNucleoid + currentGene.lastNucleoid) / 2);
          if (geneOverlapsRegions(midpoint, midpoint, regions)) genes.push(currentGene);
        }
        currentGene = newGene;
      } else if (currentGene) {
        const trimmed = line.trim();
        if (trimmed.startsWith('/gene=')) currentGene.name = (currentGene.name || (trimmed.match(/"([^"]+)"/)?.[1] ?? ""));
        else if (trimmed.startsWith('/locus_tag=')) currentGene.locusTag = (currentGene.locusTag || (trimmed.match(/"([^"]+)"/)?.[1] ?? ""));
        else if (trimmed.startsWith('/product=')) currentGene.product = (currentGene.product || (trimmed.match(/"([^"]+)"/)?.[1] ?? ""));
        else if (trimmed.startsWith('/protein_id=')) currentGene.protein = (currentGene.protein || (trimmed.match(/"([^"]+)"/)?.[1] ?? ""));
      }
    }
    if (currentGene) {
      const midpoint = Math.round((currentGene.firstNucleoid + currentGene.lastNucleoid) / 2);
      if (geneOverlapsRegions(midpoint, midpoint, regions)) genes.push(currentGene);
    }

    if (plasmidFilePath && fs.existsSync(plasmidFilePath)) {
      const plasmidMap = new Map();
      const pStream = fs.createReadStream(plasmidFilePath);
      const pRl = readline.createInterface({ input: pStream, crlfDelay: Infinity });
      for await (const pLine of pRl) {
        const parts = pLine.split(/[\t,]/);
        if (parts.length >= 2) {
          const nuc = parseInt(parts[0]);
          const perc = parseFloat(parts[1]);
          if (!isNaN(nuc) && !isNaN(perc) && geneOverlapsRegions(nuc, nuc, regions)) {
            plasmidMap.set(nuc, perc);
          }
        }
      }

      genes.forEach(gene => {
        const midpoint = Math.round((gene.firstNucleoid + gene.lastNucleoid) / 2);
        if (plasmidMap.has(midpoint)) {
          gene.plasmidicPercent = plasmidMap.get(midpoint);
        } else {
          for (let offset = 1; offset <= 5; offset++) {
            if (plasmidMap.has(midpoint + offset)) { gene.plasmidicPercent = plasmidMap.get(midpoint + offset); break; }
            if (plasmidMap.has(midpoint - offset)) { gene.plasmidicPercent = plasmidMap.get(midpoint - offset); break; }
          }
        }
      });
    }

    return genes;
  });

  ipcMain.on('clear-service-state', () => {
    lastProcessedFilePath = null;
  });

  ipcMain.handle('save-tsv-file', async (event, content, defaultFilename) => {
    const { canceled, filePath } = await dialog.showSaveDialog(win, {
      defaultPath: defaultFilename || 'export.tsv',
      filters: [
        { name: 'TSV files', extensions: ['tsv'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });
    if (canceled || !filePath) return { saved: false };
    await fs.promises.writeFile(filePath, content);
    return { saved: true, filePath };
  });

  if (!isPackaged) {
    const pythonPath = isWindows
      ? path.join(__dirname, 'backend', '.venv', 'Scripts', 'python.exe')
      : path.join(__dirname, 'backend', '.venv', 'bin', 'python3');
    const scriptPath = path.join(__dirname, 'backend', 'main.py');

    if (fs.existsSync(pythonPath)) {
      pythonProcess = spawn(pythonPath, [scriptPath]);
    }

    waitOn({ resources: ['http://127.0.0.1:5173'] }).then(() => {
      win.loadURL('http://127.0.0.1:5173');
      win.webContents.openDevTools()
    }).catch(err => console.error("Erreur waitOn:", err));
  } else {
    const indexHtml = path.join(process.resourcesPath, 'app-ui', 'index.html');
    if (!fs.existsSync(indexHtml)) {
      console.error('UI build missing:', indexHtml);
    }
    win.loadFile(indexHtml);
  }
}
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (pythonProcess) pythonProcess.kill();
  if (vueProcess) vueProcess.kill();
  app.quit();
});