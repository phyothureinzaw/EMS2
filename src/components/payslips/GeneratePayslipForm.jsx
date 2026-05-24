import { Loader2, Plus, X } from "lucide-react";
import { useState } from "react"
import { useGeneratePayslipMutation } from "../../store/api/apiSlice";
import toast from "react-hot-toast";

const GeneratePayslipForm = ({employees,onSuccess}) => {

    const [isOpen,setIsOpen] = useState(false);
    const [generatePayslip, { isLoading: loading }] = useGeneratePayslipMutation();

    if(!isOpen) return (
        <button onClick={()=>setIsOpen(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4"/>Generate Payslip
        </button>
    )

    const handleSubmit = async (e)=>{
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries());

        // Basic validation and formatting
        data.month = parseInt(data.month);
        data.year = parseInt(data.year);
        data.basicSalary = parseFloat(data.basicSalary);
        data.allowances = parseFloat(data.allowances);
        data.deductions = parseFloat(data.deductions);
        data.netSalary = data.basicSalary + data.allowances - data.deductions;
        data.createdAt = new Date().toISOString();

        if (data.basicSalary <= 0) {
            toast.error("Basic salary must be greater than 0");
            return;
        }

        if (data.netSalary < 0) {
            toast.error("Net salary cannot be negative. Check deductions.");
            return;
        }

        try {
            await generatePayslip(data).unwrap();
            toast.success("Payslip generated successfully");
            setIsOpen(false);
            if (onSuccess) onSuccess();
        } catch (err) {
            toast.error(err.data?.message || "Failed to generate payslip");
        }
    }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="card max-w-lg w-full p-6 animate-slide-up">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-900">Generate Monthly Payslip</h3>
                <button onClick={()=>setIsOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                    <X size={20}/>
                </button>
            </div>
            
            <form onSubmit={handleSubmit}>
                {/* Select Employee */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Employee</label>
                    <select name="employeeId" required>
                        {
                            employees.map((e)=>(
                                <option key={e.id} value={e.id}>
                                    {e.firstName} {e.lastName} ({e.position})
                                </option>
                            ))
                        }
                    </select>
                </div>

                {/* Select Month and Year */}
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Month</label>
                        <select name="month">
                            {Array.from({length: 12}, (_, i)=> i+1).map((m)=>(
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Year</label>
                        <input type="number" name="year" defaultValue={new Date().getFullYear()} />
                    </div>
                </div>

                {/* Basic Salary */}

                  <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Basic Salary</label>
                        <input type="number" name="basicSalary" required placeholder="5000" />
                    </div>           

                {/* Allowances and Deductions */}

                <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Allowances</label>
                        <input type="number" name="allowances" defaultValue="0"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Deductions</label>
                        <input type="number" name="deductions" defaultValue="0"/>
                    </div>
                </div>            

                {/* Buttons */}

                <div className="flex justify-end gap-3 pt-2">
                    <button onClick={()=>setIsOpen(false)} type="button" className="btn-secondary">
                            Cancel
                    </button>
                    <button disabled={loading} type="submit" className="btn-primary flex items-center">
                            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin"/>}
                            Generate
                    </button>
                </div>
            </form>
        </div>
    </div>
  )
}

export default GeneratePayslipForm