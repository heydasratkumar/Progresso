import { Outlet } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setTodos } from "../../app/Features/TodoSlice/todoSlice";
import api from "../../components/Api/Api.component";
import ErrorMessageCMP from "../../components/ErrorMessageCMP/ErrorMessageCMP";

const DashboardLayout = () => {

    const dispatch = useDispatch()
    const [error, setError] = useState(null)
    const { todos } = useSelector((state) => state.todoSlice)
    const { isLoading } = useSelector((state) => state.auth)


    useEffect(() => {
        const getTodos = async () => {
            try {
                const res = await api.get("/todo");

                if (res.data.success) {
                    dispatch(setTodos(res.data.data))
                }

            } catch (error) {
                setError(error?.response?.data?.message)
            }
        }
        getTodos()
    }, [dispatch])

    return (
        <div className="min-h-screen bg-[#171A19] md:ml-64">
            <Navbar />
            {error ? <ErrorMessageCMP error={error} /> : null}

            <main>
                <Outlet />
            </main>
        </div>
    );
};

export default DashboardLayout;