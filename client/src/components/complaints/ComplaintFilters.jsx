import {
  Button,
  Card,
  CardContent,
  FormControl,
  FormControlLabel,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ClearAllRoundedIcon from '@mui/icons-material/ClearAllRounded';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../utils/constants';

export default function ComplaintFilters({
  filters,
  categories = [],
  searchQuery = '',
  onSearchChange,
  onFilterChange,
  onClear,
}) {
  const hasActiveFilters = Boolean(
    filters.status ||
      filters.priority ||
      filters.category_id ||
      filters.overdue === 'true' ||
      searchQuery.trim()
  );

  return (
    <Card sx={{ mb: 2.5 }}>
      <CardContent sx={{ p: { xs: 2, sm: 2.25 } }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="Search title"
              placeholder="Search complaints..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={6} sm={3} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel id="filter-status-label" htmlFor="filter-status-select">
                Status
              </InputLabel>
              <Select
                id="filter-status-select"
                labelId="filter-status-label"
                label="Status"
                value={filters.status || ''}
                onChange={(e) => onFilterChange('status', e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} sm={3} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel id="filter-priority-label" htmlFor="filter-priority-select">
                Priority
              </InputLabel>
              <Select
                id="filter-priority-select"
                labelId="filter-priority-label"
                label="Priority"
                value={filters.priority || ''}
                onChange={(e) => onFilterChange('priority', e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {PRIORITY_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={2.25}>
            <FormControl fullWidth size="small">
              <InputLabel id="filter-category-label" htmlFor="filter-category-select">
                Category
              </InputLabel>
              <Select
                id="filter-category-select"
                labelId="filter-category-label"
                label="Category"
                value={filters.category_id || ''}
                onChange={(e) => onFilterChange('category_id', e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {categories.map((cat) => (
                  <MenuItem key={cat.id} value={String(cat.id)}>
                    {cat.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={7} sm={4} md={1.75}>
            <FormControlLabel
              control={
                <Switch
                  checked={filters.overdue === 'true'}
                  onChange={(e) =>
                    onFilterChange('overdue', e.target.checked ? 'true' : '')
                  }
                  color="error"
                  size="small"
                />
              }
              label="Overdue"
              sx={{ m: 0 }}
            />
          </Grid>

          <Grid item xs={5} sm={2} md={1} sx={{ textAlign: { xs: 'right', md: 'right' } }}>
            <Button
              size="small"
              color="inherit"
              disabled={!hasActiveFilters}
              onClick={onClear}
              startIcon={<ClearAllRoundedIcon />}
            >
              Clear
            </Button>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}
