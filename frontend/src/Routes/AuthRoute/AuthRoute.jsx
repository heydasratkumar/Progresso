import { Navigate, Outlet } from "react-router-dom"
import { useSelector } from "react-redux"

const AuthRoute = () => {
    const { isLoading, isAuthenticated } = useSelector((state) => state.auth)

    if (isLoading) {
        return <div>Loading...</div>;
    }

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }
    return <Outlet/>
}

export default AuthRoute