import { Loader2Icon, LogInIcon, LogOutIcon } from "lucide-react";
import { useCheckInMutation, useCheckOutMutation } from "../../store/api/apiSlice";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "../../store/slices/authSlice";

const CheckInButton = ({todayRecord,onAction}) => {

    const user = useSelector(selectCurrentUser);
    const [checkIn, { isLoading: isCheckingIn }] = useCheckInMutation();
    const [checkOut, { isLoading: isCheckingOut }] = useCheckOutMutation();
    
    const loading = isCheckingIn || isCheckingOut;

    const handleAttendance = async ()=>{
        try {
            if (isCheckedIn) {
                await checkOut({ id: todayRecord.id, employeeId: user.id }).unwrap();
                toast.success("Clocked out successfully");
            } else {
                await checkIn({ employeeId: user.id }).unwrap();
                toast.success("Clocked in successfully");
            }
            if (onAction) onAction();
        } catch (err) {
            toast.error(err.data?.message || "Attendance action failed");
        }
    }

    if(todayRecord?.checkOut){
        return(
            <div className="flex flex-col items-center justify-center p-8 bg-slate-50 rounded-2xl border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900">Work Day Completed</h3>
                <p className="text-slate-500 text-sm mt-1">Great job! See you tomorrow.</p>
            </div>
        )
    }

    const isCheckedIn = todayRecord && !todayRecord.checkOut;

  return (
    <div className="flex flex-col z-1">
            <button onClick={handleAttendance} disabled={loading} className={`w-full max-w-xs flex justify-between items-center gap-8 p-4 rounded-xl bg-linear-to-br text-white ${isCheckedIn ? "from-slate-700 to-slate-900 shadow-slate-200" : "from-indigo-600 to-indigo-700 shadow-indigo-200 shadow-xl"}`}>
                {loading ? <Loader2Icon className="size-7 animate-spin" /> : isCheckedIn ? <LogOutIcon className="size-7" /> : <LogInIcon className="size-7"/>}

                <div className="relative flex flex-col items-center text-center">
                    <h2 className="text-lg font-medium mb-1">{loading ? 'Processing...': isCheckedIn ? "Clock Out" : "Clock In"}</h2>
                    <p className="text-xs opacity-80">{isCheckedIn ? "Click to end your shift" : "Start your work day"}</p>
                </div>
            </button>
    </div>
  )
}

export default CheckInButton