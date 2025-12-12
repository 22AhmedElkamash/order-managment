const { app, BrowserWindow } = require('electron');
const path = require('path');
const express = require('express');
const cors = require('cors');
const fs = require('fs');

// Keep a global reference of the window object
let mainWindow;
let server;
let uiServer;

// Serve the React UI
function startUIServer() {
  if (!app.isPackaged) return null; // Use React dev server in development
  
  const uiApp = express();
  const PORT = 3002;
  
  // Serve static files from build folder
  const buildPath = path.join(__dirname, 'build');
  uiApp.use(express.static(buildPath));
  
  // Serve index.html for all routes (SPA routing)
  uiApp.get('*', (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
  });
  
  const server = uiApp.listen(PORT, () => {
    console.log(`🎨 UI Server running on http://localhost:${PORT}`);
  });
  
  return server;
}

// Start backend server
function startBackendServer() {
  // Import and start the Express server
  require('./server');
}

function createWindow() {
  // Create the browser window
  const iconPath = app.isPackaged 
    ? path.join(__dirname, 'build', 'logo.jpg')
    : path.join(__dirname, 'public', 'logo.jpg');
    
  const preloadPath = path.join(__dirname, 'preload.js');
  
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    icon: iconPath,
    webPreferences: {
      preload: preloadPath,
      nodeIntegration: false,
      contextIsolation: true,
    }
  });

  // Load the app based on environment
  const isDev = process.env.NODE_ENV === 'development';
  
  if (isDev) {
    // In development, load from React dev server
    console.log('Loading from React dev server: http://localhost:3000');
    mainWindow.loadURL('http://localhost:3000');
    // Open DevTools in development
    mainWindow.webContents.openDevTools();
  } else {
    // In production, load from the local UI server
    console.log('Production mode - Loading from UI server');
    mainWindow.loadURL('http://localhost:3002').catch(err => {
      console.error('Failed to load from UI server:', err);
    });
  }

  // Log any page load errors
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Page failed to load:', errorCode, errorDescription);
  });

  // Emitted when the window is closed
  mainWindow.on('closed', function () {
    // Dereference the window object
    mainWindow = null;
  });
}

// This method will be called when Electron has finished initialization
app.whenReady().then(() => {
  // Start the backend server first
  startBackendServer();
  
  // Start UI server if packaged
  if (app.isPackaged) {
    uiServer = startUIServer();
  }
  
  // Wait a bit for servers to start, then create the window
  setTimeout(() => {
    createWindow();
  }, 500);
});

// Quit when all windows are closed
app.on('window-all-closed', function () {
  // On macOS it is common for applications to stay active until explicitly quit
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', function () {
  // On macOS it's common to re-create a window even after all windows have been closed
  if (mainWindow === null) {
    createWindow();
  }
});

// Close the backend server when the app is closed
app.on('before-quit', function () {
  // Close the servers
  if (server) {
    server.close();
  }
  if (uiServer) {
    uiServer.close();
  }
});

