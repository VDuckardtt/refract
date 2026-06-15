import { ipcMain } from 'electron'
import Store from 'electron-store'
import { IPC } from './types/ipc-channels'
import type { MainWindow } from './windows/main-window'
import type { OverlayWindow } from './windows/overlay-window'
import type { FullPrescription, OverlayState } from '../renderer/lib/types/prescription'

const store = new Store()

export function setupIpcHandlers(mainWindow: MainWindow, overlayWindow: OverlayWindow): void {
  // Overlay control ----------------------------------------------------------
  ipcMain.on(IPC.OVERLAY_STATE_UPDATE, (_event, state: OverlayState) => {
    overlayWindow.sendOverlayState(state)
  })

  ipcMain.handle(IPC.OVERLAY_TOGGLE, (_event, show: boolean) => {
    if (show) {
      overlayWindow.show()
    } else {
      overlayWindow.hide()
    }
  })

  // Gaze relay: main window computes gaze, overlay needs it -------------------
  ipcMain.on(IPC.GAZE_UPDATE, (_event, gaze) => {
    overlayWindow.getWindow()?.webContents.send(IPC.GAZE_UPDATE, gaze)
  })

  // Prescription persistence -------------------------------------------------
  ipcMain.handle(IPC.PRESCRIPTION_SAVE, (_event, prescription: FullPrescription) => {
    store.set('prescription', prescription)
    return true
  })

  ipcMain.handle(IPC.PRESCRIPTION_LOAD, () => {
    return store.get('prescription', null)
  })

  // Viewing distance ---------------------------------------------------------
  ipcMain.on(IPC.DISTANCE_UPDATE, (_event, distanceCm: number) => {
    overlayWindow.getWindow()?.webContents.send(IPC.DISTANCE_UPDATE, distanceCm)
  })

  // Main window control ------------------------------------------------------
  ipcMain.handle(IPC.WINDOW_SHOW_MAIN, () => mainWindow.show())
  ipcMain.handle(IPC.WINDOW_HIDE_MAIN, () => mainWindow.hide())
}
