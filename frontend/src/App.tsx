import { Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { ErrorBoundary } from "@/components/error-boundary"
import { AppShell } from "@/layouts/app-shell"
import { ActivityPage } from "@/pages/activity-page"
import { DashboardPage } from "@/pages/dashboard-page"
import { OrdersPage } from "@/pages/orders-page"
import { PageFallback } from "@/pages/page-fallback"
import { ProductsPage } from "@/pages/products-page"
import { SettingsPage } from "@/pages/settings-page"
import { StockPage } from "@/pages/stock-page"

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/products" replace />} />
        <Route
          path="/dashboard"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageFallback />}>
                <DashboardPage />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/products"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageFallback />}>
                <ProductsPage />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/stock"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageFallback />}>
                <StockPage />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/orders"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageFallback />}>
                <OrdersPage />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/activity"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageFallback />}>
                <ActivityPage />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route path="/settings" element={<SettingsPage key="general" section="general" />} />
        <Route
          path="/settings/workspace"
          element={<SettingsPage key="workspace" section="workspace" />}
        />
        <Route path="*" element={<Navigate to="/products" replace />} />
      </Route>
    </Routes>
  )
}
