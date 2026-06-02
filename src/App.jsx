import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import TeamsPage from './pages/teams/TeamsPage'
import KitsPage from './pages/kits/KitsPage'
import ActivitiesPage from './pages/configuration/ActivitiesPage'
import OrdersPage from './pages/orders/OrdersPage'
import OrderDetailPage from './pages/orders/OrderDetailPage'
import TasksPage from './pages/tasks/TasksPage'
import PreProductionPage from './pages/preproduction/PreProductionPage'
import ProductionPage from './pages/production/ProductionPage'
import PostProductionPage from './pages/postproduction/PostProductionPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="teams" element={<TeamsPage />} />
        <Route path="kits" element={<KitsPage />} />
        <Route path="activities" element={<ActivitiesPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="preproduction" element={<PreProductionPage />} />
        <Route path="production" element={<ProductionPage />} />
        <Route path="postproduction" element={<PostProductionPage />} />
      </Route>
    </Routes>
  )
}
