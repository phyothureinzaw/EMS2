import Loading from "../components/Loading";
import EmployeeDashboard from "../components/EmployeeDashboard";
import AdminDashboard from "../components/AdminDashboard";
import { 
  useGetEmployeesQuery, 
  useGetLeavesQuery, 
  useGetAttendanceQuery, 
  useGetPayslipsQuery,
  useGetProfileQuery
} from "../store/api/apiSlice";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "../store/slices/authSlice";
import { DEPARTMENTS } from "../assets/assets";

const Dashboard = () => {
  const user = useSelector(selectCurrentUser);
  const isAdmin = user?.role === "ADMIN";

  const { data: employees = [], isLoading: isEmpLoading } = useGetEmployeesQuery();
  const { data: leaves = [], isLoading: isLeaveLoading } = useGetLeavesQuery();
  const { data: attendance = [], isLoading: isAttendLoading } = useGetAttendanceQuery();
  const { data: payslips = [], isLoading: isPayLoading } = useGetPayslipsQuery();
  const { data: profile, isLoading: isProfileLoading } = useGetProfileQuery(undefined, {
    skip: isAdmin
  });

  const isLoading = isEmpLoading || isLeaveLoading || isAttendLoading || isPayLoading || (!isAdmin && isProfileLoading);

  if (isLoading) return <Loading />

  if (isAdmin) {
    const today = new Date().toDateString();
    const stats = {
      role: "ADMIN",
      totalEmployees: employees.length,
      totalDepartments: DEPARTMENTS.length,
      todayAttendance: attendance.filter(a => new Date(a.date).toDateString() === today).length,
      pendingLeaves: leaves.filter(l => l.status === "PENDING").length
    };
    return <AdminDashboard data={stats} />;
  } else {
    // For Employee Dashboard
    const employeeLeaves = leaves.filter(l => l.employeeId === user.id);
    const employeeAttendance = attendance.filter(a => a.employeeId === user.id);
    const employeePayslips = payslips.filter(p => p.employeeId === user.id);
    
    // Sort payslips by date/year/month to get the latest
    const latestPayslip = [...employeePayslips].sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
    })[0];

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthAttendance = employeeAttendance.filter(a => {
        const d = new Date(a.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }).length;

    const stats = {
      currentMonthAttendance: monthAttendance,
      pendingLeaves: employeeLeaves.filter(l => l.status === "PENDING").length,
      latestPayslip: latestPayslip || { netSalary: 0 },
      employee: profile || {
        firstName: user.firstName,
        lastName: user.lastName,
        position: "Employee",
        department: "General"
      }
    };
    return <EmployeeDashboard data={stats} />;
  }
}

export default Dashboard