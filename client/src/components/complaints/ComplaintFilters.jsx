import {
  Box,
  Button,
  FormControlLabel,
  InputAdornment,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  useTheme,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../utils/constants';
import { FormField } from '../common';

const filterInputSx = {
  '& .MuiOutlinedInput-root': {
    minHeight: 40,
    height: 40,
    fontSize: '0.8125rem',
  },
};

export default function ComplaintFilters({
  filters,
  categories = [],
  searchQuery = '',
  onSearchChange,
  onFilterChange,
  onClear,
}) {
  const theme = useTheme();
  const { tokens } = theme.palette;

  const hasActiveFilters = Boolean(
    filters.status ||
      filters.priority ||
      filters.category_id ||
      filters.overdue === 'true' ||
      searchQuery.trim()
  );

  return (
    <Box
      sx={{
        mb: 2,
        p: 2,
        borderRadius: '16px',
        backgroundColor: tokens.cardBottom,
        border: `1px solid ${tokens.border}`,
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: 'repeat(2, minmax(0, 1fr))',
            lg: 'minmax(200px, 1.4fr) repeat(3, minmax(130px, 1fr)) auto auto',
          },
          gap: '12px',
          alignItems: 'end',
        }}
      >
        <FormField label="Search" htmlFor="filter-search">
          <TextField
            id="filter-search"
            fullWidth
            placeholder="Search by title..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            sx={filterInputSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon sx={{ fontSize: 16, color: tokens.textMuted }} />
                </InputAdornment>
              ),
            }}
          />
        </FormField>

        <FormField label="Status" htmlFor="filter-status-select">
          <Select
            id="filter-status-select"
            displayEmpty
            fullWidth
            value={filters.status || ''}
            onChange={(e) => onFilterChange('status', e.target.value)}
            sx={{ minHeight: 40, height: 40, fontSize: '0.8125rem' }}
          >
            <MenuItem value="">All</MenuItem>
            {STATUS_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormField>

        <FormField label="Priority" htmlFor="filter-priority-select">
          <Select
            id="filter-priority-select"
            displayEmpty
            fullWidth
            value={filters.priority || ''}
            onChange={(e) => onFilterChange('priority', e.target.value)}
            sx={{ minHeight: 40, height: 40, fontSize: '0.8125rem' }}
          >
            <MenuItem value="">All</MenuItem>
            {PRIORITY_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormField>

        <FormField label="Category" htmlFor="filter-category-select">
          <Select
            id="filter-category-select"
            displayEmpty
            fullWidth
            value={filters.category_id || ''}
            onChange={(e) => onFilterChange('category_id', e.target.value)}
            sx={{ minHeight: 40, height: 40, fontSize: '0.8125rem' }}
          >
            <MenuItem value="">All</MenuItem>
            {categories.map((cat) => (
              <MenuItem key={cat.id} value={String(cat.id)}>
                {cat.name}
              </MenuItem>
            ))}
          </Select>
        </FormField>

        <Stack justifyContent="center" sx={{ height: 40 }}>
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
            sx={{
              m: 0,
              '& .MuiFormControlLabel-label': {
                fontSize: '0.8125rem',
                color: tokens.textSecondary,
              },
            }}
          />
        </Stack>

        <Button
          size="small"
          variant="outlined"
          disabled={!hasActiveFilters}
          onClick={onClear}
          sx={{ height: 40, px: 2 }}
        >
          Clear
        </Button>
      </Box>
    </Box>
  );
}
