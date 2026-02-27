import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet, Navigate } from '@tanstack/react-router';
import { Toaster } from '@/components/ui/sonner';
import Layout from './components/Layout';
import AuthGuard from './components/AuthGuard';
import SimpleAuthGuard from './components/SimpleAuthGuard';
import AttendanceMarking from './pages/AttendanceMarking';
import AttendanceSummary from './pages/AttendanceSummary';
import Login from './pages/Login';

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster richColors position="top-right" />
    </>
  ),
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: Login,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => <Navigate to="/login" />,
});

const attendanceMarkingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/attendance-marking',
  component: () => (
    <SimpleAuthGuard>
      <Layout>
        <AuthGuard>
          <AttendanceMarking />
        </AuthGuard>
      </Layout>
    </SimpleAuthGuard>
  ),
});

const attendanceSummaryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/attendance-summary',
  component: () => (
    <SimpleAuthGuard>
      <Layout>
        <AuthGuard>
          <AttendanceSummary />
        </AuthGuard>
      </Layout>
    </SimpleAuthGuard>
  ),
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  indexRoute,
  attendanceMarkingRoute,
  attendanceSummaryRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
