'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('fwdNative', {
  get: k => ipcRenderer.sendSync('kv-get', k),
  set: (k, v) => ipcRenderer.sendSync('kv-set', k, v),
  attPut: (id, meta, bytes) => ipcRenderer.invoke('att-put', id, meta, bytes),
  attGet: id => ipcRenderer.invoke('att-get', id),
  attDel: id => ipcRenderer.invoke('att-del', id),
  info: () => ipcRenderer.invoke('info'),
  backupNow: () => ipcRenderer.invoke('backup-now'),
  openData: () => ipcRenderer.invoke('open-data')
});
