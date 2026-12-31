import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";


import { createRoot } from 'react-dom/client';
import { Navigate } from "react-router-dom";
import './index.css';
import App from './App.jsx';
import store from './app/store/store.js';
import { Provider } from 'react-redux';
import { AuthRoute, ProtectedRoute } from './Routes/index.js';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { SignIn, SignUp, Dashboard } from './pages/index.js';
import NotFoundCMP from "./components/not-found-cmp/NotFoundCMP.jsx";
import DashboardLayout from "./pages/DashboardLayout/DashboardLayout.jsx";
import { Archived, Todos } from "./components/index.js";
import Setting from "./components/setting/Setting.jsx";

const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            {
                element: <AuthRoute />,
                children: [
                    {
                        path: "sign-up",
                        element: <SignUp />
                    },
                    {
                        path: "sign-in",
                        element: <SignIn />
                    }
                ]
            },
            {
                element: <ProtectedRoute />,
                children: [
                    {

                        element: <DashboardLayout />,
                        children: [
                            {
                                path: "dashboard",
                                element: <Dashboard />
                            }, {
                                path: "/settings",
                                element: <Setting/>
                            },
                            {
                                path: "/archived",
                                element: <Archived />
                            }, {
                                path: "/",
                                element: <Todos />
                            }
                        ]
                    }
                ]
            }, {
                path: "*",
                element: <NotFoundCMP />
            }
        ]
    }
]);

createRoot(document.getElementById('root')).render(
    <Provider store={store}>
        <RouterProvider router={router} />
    </Provider>
);
