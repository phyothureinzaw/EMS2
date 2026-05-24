import Loading from "../components/Loading";
import PaySlipList from "../components/payslips/PaySlipList";
import GeneratePayslipForm from "../components/payslips/GeneratePayslipForm";
import { useGetEmployeesQuery, useGetPayslipsQuery } from "../store/api/apiSlice";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "../store/slices/authSlice";

const Payslips = () => {
  const user = useSelector(selectCurrentUser);
  const isAdmin = user?.role === "ADMIN";

  const { data: allPayslips = [], isLoading: isLoadingPayslips, refetch } = useGetPayslipsQuery();
  const { data: employees = [], isLoading: isLoadingEmployees } = useGetEmployeesQuery(undefined, {
    skip: !isAdmin
  });
  
  if(isLoadingPayslips || (isAdmin && isLoadingEmployees)) return <Loading />

  const payslips = isAdmin ? allPayslips : allPayslips.filter(p => p.employeeId === user.id);

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="page-title">Payslips</h1>
          <p className="page-subtitle">{isAdmin ? "Generate and manage employee payslips" : "Your payslip history"}</p>
        </div>
        {isAdmin && <GeneratePayslipForm employees={employees} onSuccess={refetch}/>}
      </div>
      <PaySlipList payslips={payslips} isAdmin={isAdmin}/>
    </div>
  )
}

export default Payslips