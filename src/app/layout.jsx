import { Outlet, useLocation } from 'react-router-dom';
// import { Suspense } from 'react';
import { Navbar } from '../components';
import { ErrorBoundary } from './error-boundary';
import { LazyBoundary } from '../helpers';

export const Layout = () => {
  const location = useLocation();

  return (
    <>
      <Navbar />
      <main style={{ padding: 20 }}>
        <ErrorBoundary resetKeys={[location.pathname, location.search]}>
          <LazyBoundary fallback={<div>Loading page...</div>}>
            <Outlet />
          </LazyBoundary>
        </ErrorBoundary>
      </main>
    </>
  );
};
