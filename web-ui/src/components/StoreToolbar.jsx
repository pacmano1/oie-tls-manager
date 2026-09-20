import React from 'react'
import { Box, Stack, Typography, Button, Alert, IconButton, Tooltip, ToggleButtonGroup, ToggleButton } from '@mui/material'
import ViewListIcon from '@mui/icons-material/ViewList'
import GridViewIcon from '@mui/icons-material/GridView'

export default function StoreToolbar({
  title,
  warning,
  actions = [],
  viewMode,
  onViewModeChange,
}) {
  return (
    <Box sx={{ mb: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>{title}</Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          {/* View mode toggle */}
          {viewMode && onViewModeChange && (
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(e, newMode) => newMode && onViewModeChange(newMode)}
              size="small"
              sx={{ mr: 1 }}
            >
              <ToggleButton value="list" aria-label="list view">
                <Tooltip title="List view" arrow>
                  <ViewListIcon fontSize="small" />
                </Tooltip>
              </ToggleButton>
              <ToggleButton value="grid" aria-label="grid view">
                <Tooltip title="Grid view" arrow>
                  <GridViewIcon fontSize="small" />
                </Tooltip>
              </ToggleButton>
            </ToggleButtonGroup>
          )}
          {actions.map((a) => (
            <Button key={a.key} variant={a.variant ?? 'outlined'} color={a.color ?? 'primary'} onClick={a.onClick}>
              {a.label}
            </Button>
          ))}
        </Stack>
      </Stack>
      {warning ? <Alert severity="warning" variant="outlined">{warning}</Alert> : null}
    </Box>
  )
}
