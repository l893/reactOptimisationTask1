import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react';
import {
  useParams,
  Link,
  useSearchParams,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { SortControls } from '../../components';
import { fetchCategoryPage } from '../../services';
import { ALLOWED_CATEGORIES } from '../../constants';

export const CategoryPage = () => {
  const { category } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const loadMoreSentinelElementRef = useRef(null);
  const activeRequestControllerRef = useRef(null);

  const [items, setItems] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [requestErrorMessage, setRequestErrorMessage] = useState(null);

  const isValidCategory = ALLOWED_CATEGORIES.includes(category);
  const sort = searchParams.get('sort');

  const sortedItems = useMemo(() => {
    if (!sort) return items;

    return [...items].sort((firstItem, secondItem) => {
      const firstCreatedAt = new Date(firstItem.created).getTime();
      const secondCreatedAt = new Date(secondItem.created).getTime();
      return sort === 'asc'
        ? firstCreatedAt - secondCreatedAt
        : secondCreatedAt - firstCreatedAt;
    });
  }, [items, sort]);

  const loadPage = useCallback(
    async ({ pageToLoad, replaceExistingItems }) => {
      if (!isValidCategory) return;

      activeRequestControllerRef.current?.abort();
      const requestController = new AbortController();
      activeRequestControllerRef.current = requestController;

      setRequestErrorMessage(null);
      if (replaceExistingItems) setIsInitialLoading(true);
      else setIsLoadingMore(true);

      try {
        const responseData = await fetchCategoryPage(category, pageToLoad, {
          signal: requestController.signal,
        });

        const nextItems = Array.isArray(responseData?.results)
          ? responseData.results
          : [];
        const nextPageExists = Boolean(responseData?.info?.next);

        setItems((previousItems) =>
          replaceExistingItems ? nextItems : [...previousItems, ...nextItems],
        );
        setCurrentPage(pageToLoad);
        setHasNextPage(nextPageExists);
      } catch (error) {
        if (requestController.signal.aborted) return;
        setRequestErrorMessage(
          error instanceof Error ? error.message : String(error),
        );
      } finally {
        if (replaceExistingItems) setIsInitialLoading(false);
        else setIsLoadingMore(false);
      }
    },
    [category, isValidCategory],
  );

  const loadNextPage = useCallback(() => {
    if (!hasNextPage) return;
    if (isInitialLoading || isLoadingMore) return;
    void loadPage({ pageToLoad: currentPage + 1, replaceExistingItems: false });
  }, [currentPage, hasNextPage, isInitialLoading, isLoadingMore, loadPage]);

  useEffect(() => {
    if (!isValidCategory) return;

    setItems([]);
    setCurrentPage(1);
    setHasNextPage(false);
    void loadPage({ pageToLoad: 1, replaceExistingItems: true });

    return () => activeRequestControllerRef.current?.abort();
  }, [isValidCategory, category, loadPage]);

  useEffect(() => {
    const shouldObserve =
      isValidCategory && hasNextPage && !isInitialLoading && !isLoadingMore;
    if (!shouldObserve) return;

    const sentinelElement = loadMoreSentinelElementRef.current;
    if (!sentinelElement) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (firstEntry?.isIntersecting) {
          loadNextPage();
        }
      },
      { rootMargin: '400px' },
    );

    observer.observe(sentinelElement);
    return () => observer.disconnect();
  }, [
    hasNextPage,
    isInitialLoading,
    isLoadingMore,
    isValidCategory,
    loadNextPage,
  ]);

  const [isSortPending, startSortTransition] = useTransition();

  const handleSortChange = (nextSort) => {
    startSortTransition(() => {
      setSearchParams((previousSearchParams) => {
        const nextSearchParams = new URLSearchParams(previousSearchParams);

        if (!nextSort) nextSearchParams.delete('sort');
        else nextSearchParams.set('sort', nextSort);

        return nextSearchParams;
      });
    });
  };

  if (!isValidCategory) {
    return <Navigate to="/404" replace />;
  }

  return (
    <>
      <h2>{category}</h2>

      <SortControls sort={sort} onChange={handleSortChange} />

      {requestErrorMessage ? (
        <div style={{ marginBottom: 16, color: '#b91c1c' }}>
          <div>Failed to load data: {requestErrorMessage}</div>
          <button
            type="button"
            onClick={() =>
              loadPage({ pageToLoad: 1, replaceExistingItems: true })
            }
            disabled={isInitialLoading}
          >
            Retry
          </button>
        </div>
      ) : null}

      {isInitialLoading ? <div>Loading...</div> : null}

      <ul>
        {sortedItems.map((item) => (
          <li key={item.id}>
            <Link
              to={{ pathname: String(item.id), search: location.search }}
              relative="path"
            >
              {item.name}
            </Link>
          </li>
        ))}
      </ul>

      {isSortPending ? <div>Sorting...</div> : null}
      {isLoadingMore ? <div>Loading more...</div> : null}

      {hasNextPage ? (
        <div ref={loadMoreSentinelElementRef} style={{ height: 1 }} />
      ) : items.length > 0 ? (
        <div style={{ color: '#6b7280' }}>End of list</div>
      ) : null}
    </>
  );
};
