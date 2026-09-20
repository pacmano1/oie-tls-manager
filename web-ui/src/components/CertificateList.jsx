import React from 'react'
import { Box, CircularProgress, Typography, Alert, Grid, Stack } from '@mui/material'
import CertificateCard from './CertificateCard'
import CertificateTable from './CertificateTable'

export default function CertificateList({
  rows,
  loading,
  error,
  emptyText = 'No certificates found.',
  onViewDetails,
  onExport,
  onEditAlias,
  onRemove,
  showPrivateKeys = false,
  viewMode = 'list', // 'list' or 'grid'
}) {
  if (loading) {
    return (
      <Stack direction="row" spacing={1} alignItems="center">
        <CircularProgress size={20} />
        <Typography variant="body2">Loading certificates…</Typography>
      </Stack>
    )
  }
  if (error) return <Alert severity="error">{error}</Alert>
  if (!rows || rows.length === 0) return <Typography variant="body2" color="text.secondary">{emptyText}</Typography>

  // List view - use table
  if (viewMode === 'list') {
    return (
      <CertificateTable
        rows={rows}
        loading={loading}
        error={error}
        emptyText={emptyText}
        onViewDetails={onViewDetails}
        onEditAlias={onEditAlias}
        onRemove={onRemove}
      />
    )
  }

  // Grid view - use cards
  return (
    <Grid container spacing={2} sx={{ pb: 4 }}>
      {rows.map((row) => (
        <Grid
          item
          key={row.alias}
          size={{
            xs: 4,
            sm: 4,
            md: 4,
            lg: 4,
            xl: 4
          }}
        >
          <CertificateCard
            certificate={row}
            onViewDetails={onViewDetails}
            onExport={onExport}
            onEditAlias={onEditAlias}
            onRemove={onRemove}
            showPrivateKeys={showPrivateKeys}
          />
        </Grid>
      ))}
    </Grid>
  )
}
