const { app, BrowserWindow } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const waitOn = require('wait-on');

let pythonProcess = null;
let vueProcess = null;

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

  win.setMenuBarVisibility(false);

  vueProcess = spawn('npx', ['vite', 'frontend', '--config', 'frontend/vite.config.ts'], {
    shell: true
  });

  const pythonPath = path.join(__dirname, 'backend', '.venv', 'bin', 'python3');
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