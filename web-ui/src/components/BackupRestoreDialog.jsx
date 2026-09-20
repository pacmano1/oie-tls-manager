import React, { useState, useRef } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Typography,
  Alert,
  CircularProgress,
  Box,
  Divider,
} from '@mui/material'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import FileUploadIcon from '@mui/icons-material/FileUpload'
import { fetchBackup, restoreBackup } from '../services/tlsService'

export default function BackupRestoreDialog({ open, onClose, onRestoreSuccess }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  const handleExport = async () => {
    setLoading(true)
    setError('')

    try {
      const backupData = await fetchBackup()

      // Create downloadable file
      const jsonString = JSON.stringify(backupData, null, 2)
      const blob = new Blob([jsonString], { type: 'application/json' })
      const url = URL.createObjectURL(blob)

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
      const filename = `tls-backup-${timestamp}.json`

      // Trigger download
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      onClose()
    } catch (err) {
      setError(err.message || 'Failed to export backup')
    } finally {
      setLoading(false)
    }
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelect = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setLoading(true)
    setError('')

    try {
      const text = await file.text()
      const backupData = JSON.parse(text)

      // Validate backup data structure
      if (!backupData.version || !backupData.exportedAt) {
        throw new Error('Invalid backup file format')
      }

      await restoreBackup(backupData)
      onRestoreSuccess?.()
      onClose()
    } catch (err) {
      if (err instanceof SyntaxError) {
        setError('Invalid JSON file')
      } else {
        setError(err.message || 'Failed to restore backup')
      }
    } finally {
      setLoading(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleClose = () => {
    if (!loading) {
      setError('')
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Backup & Restore</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ pt: 1 }}>
          {error && (
            <Alert severity="error" onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* Export Section */}
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Export Backup
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Download all trusted certificates and local key pairs as a JSON file.
            </Typography>
            <Button
              variant="outlined"
              color="primary"
              startIcon={loading ? <CircularProgress size={20} /> : <FileDownloadIcon />}
              onClick={handleExport}
              disabled={loading}
            >
              Export Backup
            </Button>
          </Box>

          <Divider />

          {/* Import Section */}
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Restore from Backup
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Restore certificates from a previously exported backup file.
            </Typography>
            <Alert severity="warning" sx={{ mb: 2 }}>
              This will replace all existing trusted certificates and local key pairs.
            </Alert>
            <input
              type="file"
              accept=".json"
              ref={fileInputRef}
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
            <Button
              variant="outlined"
              color="warning"
              startIcon={loading ? <CircularProgress size={20} /> : <FileUploadIcon />}
              onClick={handleImportClick}
              disabled={loading}
            >
              Select Backup File
            </Button>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}
