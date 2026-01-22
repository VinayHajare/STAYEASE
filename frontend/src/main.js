import { jsx as _jsx } from "react/jsx-runtime";
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import App from './App';
createRoot(document.getElementById('root')).render(_jsx(StrictMode, { children: _jsx(RouterProvider, { router: createBrowserRouter([
            { path: '/', element: _jsx(App, {}) },
            { path: '*', element: _jsx(App, {}) },
        ]) }) }));
