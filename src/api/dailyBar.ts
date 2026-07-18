import { uploadFile, uploadFiles } from './client'
import type { DailyBarFolderImportResult, DailyBarImportResult } from '../types'

export function importDailyBarCsv(file: File) {
  return uploadFile<DailyBarImportResult>('/api/daily-bar/import', file)
}

export function importDailyBarFolder(files: File[]) {
  return uploadFiles<DailyBarFolderImportResult>('/api/daily-bar/import/folder', files)
}
