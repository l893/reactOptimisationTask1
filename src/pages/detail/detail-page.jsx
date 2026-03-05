import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, Navigate, Link, useLocation } from 'react-router-dom';
import { fetchItemById } from '../../services';
import { ALLOWED_CATEGORIES, FIELD_MAP } from '../../constants';

export const DetailPage = () => {
  const { category, id } = useParams();
  const location = useLocation();

  const activeRequestControllerRef = useRef(null);

  const [item, setItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [requestErrorMessage, setRequestErrorMessage] = useState(null);

  const isValidCategory = ALLOWED_CATEGORIES.includes(category);

  const loadItem = useCallback(async () => {
    if (!isValidCategory) return;

    activeRequestControllerRef.current?.abort();
    const requestController = new AbortController();
    activeRequestControllerRef.current = requestController;

    setIsLoading(true);
    setRequestErrorMessage(null);

    try {
      const loadedItem = await fetchItemById(category, id, {
        signal: requestController.signal,
      });
      setItem(loadedItem);
    } catch (error) {
      if (requestController.signal.aborted) return;
      setRequestErrorMessage(
        error instanceof Error ? error.message : String(error),
      );
      setItem(null);
    } finally {
      if (!requestController.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [category, id, isValidCategory]);

  useEffect(() => {
    void loadItem();
    return () => activeRequestControllerRef.current?.abort();
  }, [loadItem]);

  if (!isValidCategory) return <Navigate to="/404" replace />;

  if (isLoading) return <div>Loading...</div>;

  if (requestErrorMessage) {
    return (
      <div style={{ color: '#b91c1c' }}>
        <div>Failed to load item: {requestErrorMessage}</div>
        <button type="button" onClick={loadItem}>
          Retry
        </button>
      </div>
    );
  }

  if (!item) return <Navigate to="/404" replace />;

  const fields = FIELD_MAP[category] ?? [];

  return (
    <>
      <Link to={`..${location.search}`} relative="path">
        ← Back to list
      </Link>

      <section
        style={{
          marginTop: 12,
          padding: 16,
          border: '1px solid #e5e7eb',
          borderRadius: 12,
          maxWidth: 720,
        }}
      >
        <header style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          {category === 'characters' && item.image ? (
            <img
              src={item.image}
              alt={item.name}
              width={96}
              height={96}
              style={{ borderRadius: 12, objectFit: 'cover' }}
              loading="lazy"
            />
          ) : null}

          <div>
            <h2 style={{ margin: 0 }}>{item.name}</h2>
            <div style={{ color: '#6b7280', marginTop: 4 }}>
              Category: <strong>{category}</strong> · ID:{' '}
              <strong>{item.id}</strong>
            </div>
          </div>
        </header>

        <dl
          style={{
            marginTop: 16,
            display: 'grid',
            gridTemplateColumns: '160px 1fr',
            rowGap: 10,
            columnGap: 12,
          }}
        >
          {fields.map(({ key, label, format }) => {
            const raw = item[key];
            const value =
              raw === undefined || raw === null || raw === ''
                ? '—'
                : format
                  ? format(raw)
                  : String(raw);

            return (
              <div key={key} style={{ display: 'contents' }}>
                <dt style={{ color: '#6b7280' }}>{label}</dt>
                <dd style={{ margin: 0 }}>{value}</dd>
              </div>
            );
          })}
        </dl>
      </section>
    </>
  );
};
