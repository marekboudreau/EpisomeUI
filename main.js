const { app, BrowserWindow } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const waitOn = require('wait-on');

let pythonProcess = null;
let vueProcess = null;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800
  });

  win.setMenuBarVisibility(false);

  vueProcess = spawn('npm', ['run', 'dev'], {
    cwd: path.join(__dirname, 'frontend', 'episomeUi'),
    shell: true
  });

  const pythonPath = path.join(__dirname, 'backend', '.venv', 'bin', 'python3');
  const scriptPath = path.join(__dirname, 'backend', 'main.py');
  pythonProcess = spawn(pythonPath, [scriptPath]);

  waitOn({ resources: ['http://127.0.0.1:5173'] }).then(() => {
    console.log("Port détecté, chargement de la fenêtre...");
    win.loadURL('http://127.0.0.1:5173'); 
  }).catch(err => console.error("Erreur waitOn:", err));;
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (pythonProcess) pythonProcess.kill();
  if (vueProcess) vueProcess.kill();
  app.quit();
});