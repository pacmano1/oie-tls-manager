import React, { useState, useMemo } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Paper,
  IconButton,
  Stack,
  Typography,
  Tooltip,
  CircularProgress,
  Alert,
  Box,
} from '@mui/material'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import StatusPill from './StatusPill'

function extractCN(dn) {
  if (!dn) return ''
  const match = dn.match(/CN=([^,]+)/i)
  return match ? match[1] : dn
}

function parseDate(dateStr) {
  if (!dateStr) return null
  return new Date(dateStr)
}

export default function CertificateTable({
  rows,
  loading,
  error,
  emptyText = 'No certificates found.',
  onViewDetails,
  onEditAlias,
  onRemove,
}) {
  const [orderBy, setOrderBy] = useState('validTo')
  const [order, setOrder] = useState('asc') // Show expiring first

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc'
    setOrder(isAsc ? 'desc' : 'asc')
    setOrderBy(property)
  }

  const sortedRows = useMemo(() => {
    if (!rows) return []
    return [...rows].sort((a, b) => {
      let aVal, bVal

      if (orderBy === 'validTo' || orderBy === 'validFrom') {
        aVal = parseDate(a[orderBy])?.getTime() || 0
        bVal = parseDate(b[orderBy])?.getTime() || 0
      } else if (orderBy === 'name') {
        aVal = (a.name || a.alias || '').toLowerCase()
        bVal = (b.name || b.alias || '').toLowerCase()
      } else if (orderBy === 'subject') {
        aVal = extractCN(a.subject).toLowerCase()
        bVal = extractCN(b.subject).toLowerCase()
      } else {
        aVal = a[orderBy] || ''
        bVal = b[orderBy] || ''
      }

      if (order === 'asc') {
        return aVal < bVal ? -1 : aVal > bVal ? 1 : 0
      } else {
        return aVal > bVal ? -1 : aVal < bVal ? 1 : 0
      }
    })
  }, [rows, orderBy, order])

  if (loading) {
    return (
      <Stack direction="row" spacing={1} alignItems="center">
        <CircularProgress size={20} />
        <Typography variant="body2">Loading certificates…</Typography>
      </Stack>
    )
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>
  }

  if (!rows || rows.length === 0) {
    return <Typography variant="body2" color="text.secondary">{emptyText}</Typography>
  }

  const columns = [
    { id: 'name', label: 'Alias', sortable: true, width: '20%' },
    { id: 'subject', label: 'Subject', sortable: true, width: '25%' },
    { id: 'issuer', label: 'Issuer', sortable: false, width: '20%' },
    { id: 'validTo', label: 'Expires', sortable: true, width: '15%' },
    { id: 'status', label: 'Status', sortable: false, width: '10%' },
    { id: 'actions', label: 'Actions', sortable: false, width: '10%' },
  ]

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small" sx={{ minWidth: 650 }}>
        <TableHead>
          <TableRow sx={{ backgroundColor: 'grey.50' }}>
            {columns.map((col) => (
              <TableCell
                key={col.id}
                sx={{ fontWeight: 600, width: col.width }}
              >
                {col.sortable ? (
                  <TableSortLabel
                    active={orderBy === col.id}
                    direction={orderBy === col.id ? order : 'asc'}
                    onClick={() => handleSort(col.id)}
                  >
                    {col.label}
                  </TableSortLabel>
                ) : (
                  col.label
                )}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedRows.map((row) => (
            <TableRow
              key={row.alias}
              hover
              data-testid={`certificate-item-${row.alias}`}
              onDoubleClick={() => onViewDetails?.(row)}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell>
                <Tooltip title={row.name || row.alias} arrow>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 500,
                      maxWidth: 200,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {row.name || row.alias}
                  </Typography>
                </Tooltip>
              </TableCell>
              <TableCell>
                <Tooltip title={row.subject} arrow>
                  <Typography
                    variant="body2"
                    sx={{
                      maxWidth: 250,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {extractCN(row.subject)}
                  </Typography>
                </Tooltip>
              </TableCell>
              <TableCell>
                <Tooltip title={row.issuer} arrow>
                  <Typography
                    variant="body2"
                    sx={{
                      maxWidth: 200,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {extractCN(row.issuer)}
                  </Typography>
                </Tooltip>
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {row.validTo}
                </Typography>
              </TableCell>
              <TableCell>
                <StatusPill validFrom={row.validFrom} validTo={row.validTo} />
              </TableCell>
              <TableCell>
                <Stack direction="row" spacing={0.5}>
                  <Tooltip title="View Details" arrow>
                    <IconButton
                      size="small"
                      color="success"
                      data-testid={`view-details-${row.alias}`}
                      onClick={() => onViewDetails?.(row)}
                    >
                      <VisibilityOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  {(row.store === 'trusted' || row.store === 'private') && (
                    <>
                      <Tooltip title="Edit Alias" arrow>
                        <IconButton
                          size="small"
                          color="primary"
                          data-testid={`edit-alias-${row.alias}`}
                          onClick={() => onEditAlias?.(row)}
                        >
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Remove" arrow>
                        <IconButton
                          size="small"
                          color="error"
                          data-testid={`remove-${row.alias}`}
                          onClick={() => onRemove?.(row)}
                        >
                          <DeleteOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}
                </Stack>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
