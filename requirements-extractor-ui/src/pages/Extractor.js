import React, { useCallback, useRef, useState } from 'react';
import {
  Box, Button, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TablePagination, IconButton, CircularProgress, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField
} from "@mui/material";
import { CloudUpload, Delete, Preview, Download, Edit, Add } from "@mui/icons-material";

export default function Extractor() {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  // sanitize helper to remove any bold markers from backend
  const sanitize = (s) => (typeof s === 'string' ? s.replaceAll('<BOLD>', '').replaceAll('</BOLD>', '') : s);

  // pagination states
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // modal states
  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState(null);

  const [addOpen, setAddOpen] = useState(false);
  const [newRow, setNewRow] = useState({ contextHeading: "", keyword: "", requirementText: "" });

  const onSelect = useCallback((f) => {
    if (!f) return;
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are supported');
      setFile(null);
      return;
    }
    setError('');
    setFile(f);
  }, []);

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    onSelect(f);
  };

  const onBrowse = () => {
    if (inputRef.current) {
      inputRef.current.value = null;
      inputRef.current.click();
    }
  };

  const onPreview = async () => {
    if (!file) { setError('Please select a PDF first'); return; }
    try {
      setError('');
      setLoading(true);
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/extract/preview', {
        method: 'POST',
        headers: (() => {
          const t = localStorage.getItem('token');
          return t ? { Authorization: `Bearer ${t}` } : {};
        })(),
        body: form
      });
      if (!res.ok) {
        const ct = res.headers.get('content-type') || '';
        const payload = ct.includes('application/json') ? await res.json() : await res.text();
        const msg = typeof payload === 'string' ? payload : (payload.error || 'Failed to preview');
        throw new Error(msg);
      }
      const json = await res.json();
      const cleaned = (json || []).map((r) => ({
        ...r,
        requirementText: sanitize(r.requirementText),
        contextHeading: sanitize(r.contextHeading),
      }));
      setData(cleaned);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const onExtractExcel = async () => {
    if (!file) { setError('Please select a PDF first'); return; }
    try {
      setError('');
      setLoading(true);
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/extract/excel', {
        method: 'POST',
        headers: (() => {
          const t = localStorage.getItem('token');
          return t ? { Authorization: `Bearer ${t}` } : {};
        })(),
        body: form
      });
      if (!res.ok) {
        const ct = res.headers.get('content-type') || '';
        const payload = ct.includes('application/json') ? await res.json() : await res.text();
        const msg = typeof payload === 'string' ? payload : (payload.error || 'Failed to extract');
        throw new Error(msg);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = (file.name.replace(/\.pdf$/i, '') || 'requirements') + '_requirements.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete row
  const handleDeleteRow = (globalIndex) => {
    const updatedData = [...data];
    updatedData.splice(globalIndex, 1);
    setData(updatedData);
  };

  const handleEditRow = (row) => {
    setEditRow({ ...row });
    setEditOpen(true);
  };

  const handleEditSave = () => {
    const updated = data.map((item) =>
      item.requirementId === editRow.requirementId ? editRow : item
    );
    setData(updated);
    setEditOpen(false);
  };

  const handleAddSave = () => {
    const nextId =
      data && data.length > 0
        ? Math.max(...data.map(d => parseInt(d.requirementId.replace(/\D/g, "") || 0, 10))) + 1
        : 1;
    const newReq = {
      requirementId: `REQ-${nextId}`,
      ...newRow
    };
    setData([...data, newReq]);
    setNewRow({ contextHeading: "", keyword: "", requirementText: "" });
    setAddOpen(false);
  };

  const getNextReqId = () => {
    if (!data || data.length === 0) return "REQ-1";
    const nextId = Math.max(...data.map(d => parseInt(d.requirementId.replace(/\D/g, "") || 0, 10))) + 1;
    return `REQ-${nextId}`;
  };

  const fileBaseName = file ? file.name.replace(/\.pdf$/i, "") : "";

  return (
    <Box sx={{ p: 4, maxWidth: "1100px", margin: "0 auto" }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 4 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom color="primary">
          Requirements Extraction Tool
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          Upload a PDF document to preview requirements and export them into Excel
        </Typography>

        {/* Drop Zone */}
        <Box
          sx={{
            border: "2px dashed",
            borderColor: dragOver ? "primary.main" : "grey.400",
            borderRadius: 3,
            p: 4,
            textAlign: "center",
            backgroundColor: dragOver ? "grey.50" : "transparent",
            transition: "0.2s",
            cursor: "pointer"
          }}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={onBrowse}
        >
          <CloudUpload sx={{ fontSize: 50, color: "primary.main" }} />
          <Typography variant="h6" gutterBottom>Drag & Drop your PDF here</Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            or click to browse files
          </Typography>
          <Button
            variant="contained"
            startIcon={<CloudUpload />}
            onClick={(e) => {
              e.stopPropagation();
              onBrowse();
            }}
          >
            Select PDF File
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            style={{ display: 'none' }}
            onChange={(e) => onSelect(e.target.files?.[0] || null)}
          />
        </Box>

        {file && (
          <Box mt={2} display="flex" alignItems="center" justifyContent="space-between" p={2} bgcolor="grey.100" borderRadius={2}>
            <Typography variant="body1"><b>Selected:</b> {file.name}</Typography>
            <IconButton color="error" onClick={() => { setFile(null); setError(''); setData(null); }}>
              <Delete />
            </IconButton>
          </Box>
        )}

        {error && (
          <Typography variant="body2" color="error" mt={2}>{error}</Typography>
        )}

        <Box mt={3} display="flex" gap={2}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<Preview />}
            onClick={onPreview}
            disabled={loading}
          >
            {loading ? <CircularProgress size={20} color="inherit" /> : "Preview Data"}
          </Button>
        </Box>

        {data && <Divider sx={{ my: 3 }} />}

        {data && (
          <>
            <Box
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                textTransform: "uppercase",
                color: "white",
                backgroundColor: "primary.main",
                borderRadius: 2,
                p: 1.5,
                mb: 2
              }}
            >
              <Typography variant="h6" fontWeight="bold">{fileBaseName} Data</Typography>
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<Download />}
                onClick={onExtractExcel}
                disabled={loading}
                sx={{ ml: 2 }}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : "Extract Data"}
              </Button>
            </Box>

            <Box mb={2} display="flex" justifyContent="flex-end">
              <Button
                variant="contained"
                color="secondary"
                startIcon={<Add />}
                onClick={() => setAddOpen(true)}
              >
                Add Requirement
              </Button>
            </Box>

            <Paper sx={{ width: "100%", overflow: "hidden" }}>
              <TableContainer>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell align="center" sx={{ border: "1px solid #ccc" }}><b>Sr. No.</b></TableCell>
                      <TableCell align="center" sx={{ border: "1px solid #ccc" }}><b>Requirement ID</b></TableCell>
                      <TableCell align="center" sx={{ border: "1px solid #ccc" }}><b>Context Heading</b></TableCell>
                      <TableCell align="center" sx={{ border: "1px solid #ccc" }}><b>Keyword</b></TableCell>
                      <TableCell align="center" sx={{ border: "1px solid #ccc" }}><b>Requirement Text</b></TableCell>
                      <TableCell align="center" sx={{ border: "1px solid #ccc" }}><b>Action</b></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => {
                      const globalIndex = page * rowsPerPage + index;
                      return (
                        <TableRow key={row.requirementId} hover>
                          <TableCell align="center" sx={{ border: "1px solid #ccc" }}>{globalIndex + 1}</TableCell>
                          <TableCell align="center" sx={{ border: "1px solid #ccc" }}>{row.requirementId}</TableCell>
                          <TableCell align="center" sx={{ border: "1px solid #ccc" }}>{row.contextHeading || '-'}</TableCell>
                          <TableCell align="center" sx={{ border: "1px solid #ccc" }}>{row.keyword}</TableCell>
                          <TableCell align="center" sx={{ border: "1px solid #ccc" }}>{row.requirementText}</TableCell>
                          <TableCell align="center" sx={{ border: "1px solid #ccc" }}>
                            <Box display="flex" justifyContent="center" gap={1}>
                              <IconButton color="primary" onClick={() => handleEditRow(row)}>
                                <Edit />
                              </IconButton>
                              <IconButton color="error" onClick={() => handleDeleteRow(globalIndex)}>
                                <Delete />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>

              <TablePagination
                rowsPerPageOptions={[10, 50, 100]}
                component="div"
                count={data.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={(e, newPage) => setPage(newPage)}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(+e.target.value);
                  setPage(0);
                }}
              />
            </Paper>
          </>
        )}
      </Paper>

      {/* Edit Modal */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Requirement</DialogTitle>
        <DialogContent dividers>
          {editRow && (
            <>
              <TextField
                fullWidth
                label="Requirement ID"
                value={editRow.requirementId}
                onChange={(e) => setEditRow({ ...editRow, requirementId: e.target.value })}
                margin="dense"
              />
              <TextField
                fullWidth
                label="Context Heading"
                value={editRow.contextHeading || ''}
                onChange={(e) => setEditRow({ ...editRow, contextHeading: e.target.value })}
                margin="dense"
              />
              <TextField
                fullWidth
                label="Keyword"
                value={editRow.keyword}
                onChange={(e) => setEditRow({ ...editRow, keyword: e.target.value })}
                margin="dense"
              />
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Requirement Text"
                value={editRow.requirementText}
                onChange={(e) => setEditRow({ ...editRow, requirementText: e.target.value })}
                margin="dense"
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)} color="secondary">Cancel</Button>
          <Button onClick={handleEditSave} variant="contained" color="primary">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Add Modal */}
      <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Requirement</DialogTitle>
        <DialogContent dividers>
          <TextField
            fullWidth
            label="Requirement ID"
            value={getNextReqId()}
            disabled
            margin="dense"
          />
          <TextField
            fullWidth
            label="Context Heading"
            value={newRow.contextHeading}
            onChange={(e) => setNewRow({ ...newRow, contextHeading: e.target.value })}
            margin="dense"
          />
          <TextField
            fullWidth
            label="Keyword"
            value={newRow.keyword}
            onChange={(e) => setNewRow({ ...newRow, keyword: e.target.value })}
            margin="dense"
          />
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Requirement Text"
            value={newRow.requirementText}
            onChange={(e) => setNewRow({ ...newRow, requirementText: e.target.value })}
            margin="dense"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOpen(false)} color="secondary">Cancel</Button>
          <Button onClick={handleAddSave} variant="contained" color="primary">Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
