import {Toaster} from 'react-hot-toast'
import {Routes, Route, Navigate, Outlet} from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectCurrentUser, selectIsAuthenticated } from './store/slices/authSlice'
import LoginLanding from './pages/LoginLanding'
import Layout from './pages/Layout'
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import Attendance from './pages/Attendance'
import Leave from './pages/Leave'
import Payslips from './pages/Payslips'
import Setting from './pages/Setting'
import PrintPayslip from './pages/PrintPayslip'
import LoginForm from './components/LoginForm'

const ProtectedRoute = ({ allowedRoles }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

const PublicRoute = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

const App = () => {
  return (
    <>
      <Toaster />
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path='/login' element={<LoginLanding/>} />
          <Route path='/login/admin' element={<LoginForm role="admin" title="Admin Portal" subtitle="Sign in to manage the organization"/>} />
          <Route path='/login/employee' element={<LoginForm role="employee" title="Employee Portal" subtitle="Sign in to access your account"/>} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout/>}>
            <Route path='/dashboard' element = {<Dashboard/>} />
            
            {/* Admin Only Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path='/employees' element = {<Employees/>} />
            </Route>

            <Route path='/attendance' element = {<Attendance/>} />
            <Route path='/leave' element = {<Leave/>} />
            <Route path='/payslips' element = {<Payslips/>} />
            <Route path='/settings' element = {<Setting/>} />
          </Route>
          <Route path='/print/payslips/:id' element = {<PrintPayslip/>} />
        </Route>
        
        <Route path='/' element={<Navigate to="/dashboard" replace />} />
        <Route path='*' element = {<Navigate to="/dashboard" replace/>}/>
      </Routes>
    </>
  )
}

export default App