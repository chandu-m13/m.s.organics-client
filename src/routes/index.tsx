import { Navigate } from "react-router-dom";
import AuthGuard from "../guards/AuthGuard";
import Dashboard from "../pages/admin/dashboard";
import LoginPage from "../pages/auth/login";
import ResetPasswordPage from "../pages/auth/reset-password";
import Requests from "../pages/admin/order/requests";
import OrderManager from "../pages/admin/order/manage";
import VideoManager from '../pages/admin/video/manage';
import AdminLayout from "../layouts/AdminLayout";
import UploadNew from "../pages/admin/video/upload-new";
import LandingPage from "../pages";
import Products from "../pages/customer/Products";
import Cart from "../pages/customer/Cart";
import CustomerLayout from "../layouts/CustomerLayout";
import Dhara from "../pages/admin/dhara/index";
import ProductManage from "../pages/admin/product/manage";
import StockBatchManage from "../pages/admin/stock-batch/manage";

export const routes = [
    {
        path: '/customer', element: <CustomerLayout />,
        children: [
            { path: 'products', element: <Products /> },
            { path: 'cart', element: <Cart /> }
        ]
    },
    {
        element: <AuthGuard />,
        children: [
            { path: '/', element: <LandingPage /> },
            { path: '/login', element: <LoginPage /> },
            { path: '/reset-password', element: <ResetPasswordPage /> },
            // { path: '/dashboard', element: <Dashboard /> },
            {
                path: '/dhara', element: <AdminLayout />,
                children: [
                    { path: '', element: <Dhara /> }
                ]
            },

            {
                path: '/order', element: <AdminLayout />,
                children: [
                    { path: '', element: <Navigate to={'manage'} /> },
                    { path: 'request', element: <Requests /> },
                    { path: 'manage', element: <OrderManager /> },
                    { path: '*', element: <Navigate to="/order" /> }
                ]
            },
            {
                path: '/video', element: <AdminLayout />,
                children: [
                    { path: '', element: <Navigate to={'manage'} /> },
                    { path: 'upload', element: <UploadNew /> },
                    { path: 'manage', element: <VideoManager /> }
                ]
            },
            {
                path: '/product', element: <AdminLayout />,
                children: [
                    { path: '', element: <Navigate to={'manage'} /> },
                    { path: 'manage', element: <ProductManage /> }
                ]
            },
            {
                path: '/stock-batch', element: <AdminLayout />,
                children: [
                    { path: '', element: <Navigate to={'manage'} /> },
                    { path: 'manage', element: <StockBatchManage /> }
                ]
            },
            { path: '*', element: <Navigate to="/order" /> }
        ]
    }
]