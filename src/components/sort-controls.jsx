export const SortControls = ({ sort, onChange }) => {
  const isAsc = sort === 'asc';
  const isDesc = sort === 'desc';

  return (
    <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
      <button
        type="button"
        onClick={() => onChange('asc')}
        aria-pressed={isAsc}
        disabled={isAsc}
      >
        Sort ASC
      </button>

      <button
        type="button"
        onClick={() => onChange('desc')}
        aria-pressed={isDesc}
        disabled={isDesc}
      >
        Sort DESC
      </button>

      <button
        type="button"
        title="Удаляет параметр sort из URL"
        onClick={() => onChange(null)}
        disabled={!sort}
      >
        Clear sort
      </button>
    </div>
  );
};
