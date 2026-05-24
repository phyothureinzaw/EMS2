import Loading from "../components/Loading";
import CheckInButton from "../components/attendance/CheckInButton";
import AttendanceStats from "../components/attendance/AttendanceStats";
import AttendanceHistory from "../components/attendance/AttendanceHistory";
import { useGetAttendanceQuery } from "../store/api/apiSlice";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "../store/slices/authSlice";

const Attendance = () => {

  const user = useSelector(selectCurrentUser);
  const isAdmin = user?.role === "ADMIN";

  const { data: allHistory = [], isLoading, refetch } = useGetAttendanceQuery();
  const isDeleted = false; 

  if(isLoading) return <Loading />

  const history = isAdmin ? allHistory : allHistory.filter(a => a.employeeId === user.id);

  const today = new Date()
  today.setHours(0,0,0,0)
  const todayRecord = history.find((r)=>new Date(r.date).toDateString()===today.toDateString())

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Attendance</h1>
        <p className="page-subtitle">Track your work hours and daily check-ins</p>
      </div>

      {
        isDeleted ? (
          <div className="mb-8 p-6 bg-rose-50 border border-rose-200 rounded-2xl text-center">
            <p className="text-rose-600">You can no longer clock in or out because your employee records have been marked as deleted.</p>
          </div>
        ):(
          <div className="mb-8">
            <CheckInButton todayRecord={todayRecord} onAction={refetch} />
          </div>
        )
      }

      <AttendanceStats history={history}/>
      <AttendanceHistory history={history}/>
    </div>
  )
}

export default Attendance