export const DefaultErrorFallback = ({ error, onReset }) => {
  return (
    <section
      style={{ padding: 16, border: '1px solid #ef4444', borderRadius: 12 }}
    >
      <h2 style={{ marginTop: 0 }}>Something went wrong</h2>
      <p style={{ color: '#6b7280' }}>{error?.message ?? 'Unknown error'}</p>
      <button type="button" onClick={onReset}>
        Try again
      </button>
    </section>
  );
};
