import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';

import Login from '../pages/Login';
import Overview from '../pages/Overview';
import Products from '../pages/Products';
import ProductForm from '../pages/ProductForm';
import Categories from '../pages/Categories';
import CategoryForm from '../pages/CategoryForm';
import Inventory from '../pages/Inventory';
import RecordStock from '../pages/RecordStock';
import Orders from '../pages/Orders';
import Transactions from '../pages/Transactions';
import Payments from '../pages/Payments';
import Customers from '../pages/Customers';
import CustomerForm from '../pages/CustomerForm';
import Staff from '../pages/Staff';
import StaffForm from '../pages/StaffForm';
import Settings from '../pages/Settings';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          { path: '/', element: <Navigate to="/overview" replace /> },
          { path: '/overview', element: <Overview /> },
          { path: '/home', element: <Navigate to="/overview" replace /> },
          { path: '/products', element: <Products /> },
          { path: '/products/new', element: <ProductForm /> },
          { path: '/products/:id/edit', element: <ProductForm /> },
          { path: '/categories', element: <Categories /> },
          { path: '/categories/new', element: <CategoryForm /> },
          { path: '/categories/:id/edit', element: <CategoryForm /> },
          { path: '/inventory', element: <Inventory /> },
          { path: '/inventory/record-stock', element: <RecordStock /> },
          { path: '/orders', element: <Orders /> },
          { path: '/orders/:id', element: <Orders /> },
          { path: '/transactions', element: <Transactions /> },
          { path: '/payments', element: <Payments /> },
          { path: '/customers', element: <Customers /> },
          { path: '/customers/new', element: <CustomerForm /> },
          { path: '/customers/:id', element: <Customers /> },
          { path: '/staff', element: <Staff /> },
          { path: '/staff/new', element: <StaffForm /> },
          { path: '/staff/:id/edit', element: <StaffForm /> },
          { path: '/settings', element: <Settings /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/overview" replace />,
  },
]);

export default router;
