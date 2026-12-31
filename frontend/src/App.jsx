import api from "./components/Api/Api.component"
import { useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { login, logout, setLoading } from "./app/Features/AuthSlice/authSlice"
import { Outlet } from 'react-router-dom'
import ErrorMessageCMP from "./components/ErrorMessageCMP/ErrorMessageCMP"

const App = () => {

  const dispatch = useDispatch()

  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get("/user/me");

        if (response.data.success) {
          dispatch(login(response.data.data))
        } else {
          dispatch(logout())
        }
      } catch (error) {
        setError(error?.response.data.message)
        dispatch(logout())
      } finally {
        dispatch(setLoading(false))
      }
    }
    fetchUser()
  }, [dispatch])
  return <Outlet />

}

export default App