const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  load: () => ipcRenderer.invoke('data:load'),
  save: data => ipcRenderer.invoke('data:save', data),
  importFile: () => ipcRenderer.invoke('file:import'),
  backup: data => ipcRenderer.invoke('file:backup', data),
  speak: (text, rate) => ipcRenderer.invoke('speech:play', text, rate),
  stop: () => ipcRenderer.invoke('speech:stop'),
  aiSettings: () => ipcRenderer.invoke('ai:settings'),
  configureAI: data => ipcRenderer.invoke('ai:configure', data),
  analyze: data => ipcRenderer.invoke('ai:analyze', data)
});
