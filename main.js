const { app, BrowserWindow, ipcMain, Menu, dialog } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const waitOn = require('wait-on');
const fs = require('fs');
const readline = require('readline');

import {geneReaderService} from './frontend/src/services/geneReaderService.ts';
import { INITIAL_GENE_RANGE } from './frontend/src/constants.ts';

const buffer = 5000;

let win;
let pythonProcess = null;
let vueProcess = null;
let currentAbortController = null;
let lastProcessedFilePath = null;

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

  vueProcess = spawn('npx', ['vite', 'frontend', '--config', 'frontend/vite.config.ts'], {
    shell: true
  });

  ipcMain.on('start-parsing', (event, filePath, params) => {
    if (currentAbortController) {
      currentAbortController.abort();
    }

    currentAbortController = new AbortController();
    const { signal } = currentAbortController;

    const requestId = params?.requestId ?? 0;
    const min = params?.min ?? 0;
    const max = params?.max ?? 5000;

    const stream = fs.createReadStream(filePath, { signal });
    const rl = readline.createInterface({
      input: stream,
      crlfDelay: Infinity
    })

    signal.onabort = () => {
      rl.close();
      stream.destroy();
    };

    let batch = [] 
    let currentGene = null;

    const isNewFile = filePath !== lastProcessedFilePath
    if(isNewFile){
      lastProcessedFilePath = filePath
    }
    let totalGenomLengthFound = false;

    rl.on('line', (line) => {
      if (!totalGenomLengthFound && isNewFile) {
        const length = geneReaderService.getTotalLength(line);
        if (length !== null) {
          event.reply('genome-length', { length, requestId });
          totalGenomLengthFound = true;
        }
      }
      
      const newGene = geneReaderService.parseLine(line);
      if (newGene) {
        if (currentGene && currentGene.firstNucleoid === newGene.firstNucleoid && currentGene.lastNucleoid === newGene.lastNucleoid) {
          if (newGene.type === 'cds') currentGene.type = 'cds';
          return; 
        }
        if (currentGene) {
          if (currentGene.lastNucleoid >= min - buffer) {
            batch.push(currentGene);
            if (batch.length >= 100) {
              event.reply('genes-batch', { genes: batch, requestId: requestId });
              batch = [];
            }
          }
        }

        if (newGene.firstNucleoid > max + buffer) {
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
        else if (trimmed.startsWith('/translation=')) {
            currentGene.translation = (currentGene.translation || (trimmed.match(/"([^"]+)"/)?.[1] ?? ""));
            currentGene.isReadingTranslation = true;
        } else if (currentGene.isReadingTranslation && !trimmed.startsWith('/')) {
            currentGene.translation += trimmed.replace(/[\s"]/g, '');
        } else if (trimmed.startsWith('/')) {
            currentGene.isReadingTranslation = false;
        }
      }
    });

    rl.on('close', () => {
      if (signal.aborted) return;
      if (currentGene && currentGene.lastNucleoid >= min - buffer) {
        batch.push(currentGene);
      }

      if (batch.length > 0) event.reply('genes-batch', { genes: batch, requestId: requestId });
      event.reply('parsing-status', {state: 'finished', requestId: requestId});
    });


    rl.on('error', (err) => {
        if (err.name === 'AbortError') return;
    });
  })

  ipcMain.on('clear-service-state', () => {
    lastProcessedFilePath = null;
  });

  const pythonPath = path.join(__dirname, 'backend', '.venv', 'bin', 'python3');
  const scriptPath = path.join(__dirname, 'backend', 'main.py');
  pythonProcess = spawn(pythonPath, [scriptPath]);

  waitOn({ resources: ['http://127.0.0.1:5173'] }).then(() => {
    win.loadURL('http://127.0.0.1:5173'); 
   // win.webContents.openDevTools()
  }).catch(err => console.error("Erreur waitOn:", err));;
}
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (pythonProcess) pythonProcess.kill();
  if (vueProcess) vueProcess.kill();
  app.quit();
});