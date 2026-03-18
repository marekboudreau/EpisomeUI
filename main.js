const { app, BrowserWindow, ipcMain } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const waitOn = require('wait-on');
const fs = require('fs');
const readline = require('readline');

import {geneReaderService} from './frontend/src/services/geneReaderService.ts';
import { INITIAL_GENE_RANGE } from './frontend/src/constants.ts';

let pythonProcess = null;
let vueProcess = null;
let currentAbortController = null;
const buffer = 5000;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      sandbox: false,
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, 
      nodeIntegration: false 
    }
  });

  //win.setMenuBarVisibility(false);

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

    rl.on('line', (line) => {
      const gene = geneReaderService.parseLine(line);

      if (gene && gene.firstNucleoid > max + buffer) {
        rl.close();
        stream.destroy();
        return; 
      }

      if(gene && gene.lastNucleoid >= min - buffer) {
        batch.push(gene);
        if(batch.length >= 100){
          event.reply('genes-batch', {genes: batch, requestId: requestId});
          batch = []
        }
      }
    })

    rl.on('error', (err) => {
        if (err.name === 'AbortError') return;
    });

    rl.on('close', () => {
      if (signal.aborted) return;

      if (batch.length > 0) event.reply('genes-batch', { genes: batch, requestId: requestId });
      event.reply('parsing-status', {state: 'finished', requestId: requestId});
    });
  })

  const pythonPath = path.join(__dirname, 'backend', '.venv', 'bin', 'python3');
  const scriptPath = path.join(__dirname, 'backend', 'main.py');
  pythonProcess = spawn(pythonPath, [scriptPath]);

  waitOn({ resources: ['http://127.0.0.1:5173'] }).then(() => {
    win.loadURL('http://127.0.0.1:5173'); 
    //win.webContents.openDevTools()
  }).catch(err => console.error("Erreur waitOn:", err));;
}
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (pythonProcess) pythonProcess.kill();
  if (vueProcess) vueProcess.kill();
  app.quit();
});