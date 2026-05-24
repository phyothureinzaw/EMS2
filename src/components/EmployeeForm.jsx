import { useState } from 'react';
import {useNavigate} from 'react-router-dom'
import { DEPARTMENTS } from '../assets/assets';
import { Loader2Icon } from 'lucide-react';
import { useAddEmployeeMutation, useUpdateEmployeeMutation, useCreateUserMutation, useUpdateUserMutation } from '../store/api/apiSlice';
import toast from 'react-hot-toast';

const EmployeeForm = ({initialData,onSuccess,onCancel}) => {
    const navigate = useNavigate()
    const [addEmployee, { isLoading: isAdding }] = useAddEmployeeMutation();
    const [updateEmployee, { isLoading: isUpdating }] = useUpdateEmployeeMutation();
    const [createUser, { isLoading: isCreatingUser }] = useCreateUserMutation();
    const [updateUser] = useUpdateUserMutation();

    const isEditMode = !!initialData;
    const loading = isAdding || isUpdating || isCreatingUser;

    const handleSubmit = async (e)=>{
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        // Basic Validation
        if (!data.email.includes('@')) {
            toast.error("Invalid work email");
            return;
        }

        if (!isEditMode && data.password.length < 6) {
            toast.error("Temporary password must be at least 6 characters");
            return;
        }

        if (!data.department) {
            toast.error("Please select a department");
            return;
        }

        // Format numeric fields
        data.basicSalary = parseFloat(data.basicSalary);
        data.allowances = parseFloat(data.allowances);
        data.deductions = parseFloat(data.deductions);

        if (isNaN(data.basicSalary) || data.basicSalary < 0) {
            toast.error("Invalid basic salary");
            return;
        }

        try {
            if (isEditMode) {
                // Update Employee
                await updateEmployee({ id: initialData.id, ...data }).unwrap();
                
                // Update User (id is same)
                try {
                    await updateUser({
                        id: initialData.id,
                        email: data.email,
                        role: data.role,
                        firstName: data.firstName,
                        lastName: data.lastName,
                        ...(data.password ? { password: data.password } : {})
                    }).unwrap();
                } catch (userErr) {
                    console.error("User update failed, but employee profile updated", userErr);
                }
                
                toast.success("Employee updated successfully");
            } else {
                // Create Employee profile
                const newEmp = await addEmployee(data).unwrap();
                
                // Create User account for login (Use same ID for consistency)
                await createUser({
                    id: newEmp.id, 
                    email: data.email,
                    password: data.password,
                    role: data.role,
                    firstName: data.firstName,
                    lastName: data.lastName
                }).unwrap();

                toast.success("Account and profile created successfully!");
            }
            if (onSuccess) onSuccess();
        } catch (err) {
            toast.error(err.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} employee. Ensure JSON Server is running.`);
        }
    }

  return (
    <form onSubmit={handleSubmit} className='space-y-6 max-w-3xl animate-fade-in'>
        {/* personal information */}

            <div className='card p-5 sm:p-6'>
                <h3 className='font-medium mb-6 pb-4 border-b border-slate-100'>Personal Information</h3>
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm text-slate-700'>
                    <div>
                        <label className='block mb-2'>First Name</label>
                        <input name='firstName' required defaultValue={initialData?.firstName} />
                    </div>
                     <div>
                        <label className='block mb-2'>Last Name</label>
                        <input name='lastName' required defaultValue={initialData?.lastName} />
                    </div>
                    <div>
                        <label className='block mb-2'>Phone Number</label>
                        <input name='phone' required defaultValue={initialData?.phone} />
                    </div>
                      <div>
                        <label className='block mb-2'>Join Date</label>
                        <input name='joinDate' type='date' required defaultValue={initialData?.joinDate ? new Date(initialData.joinDate).toISOString().split("T")[0]:""} />
                    </div>
                    <div className='sm:col-span-2'>
                        <label className='block mb-2'>Bio (Optional)</label>
                        <textarea name='bio' defaultValue={initialData?.bio} rows={3} className='resize-none' placeholder='Brief description...' />
                    </div>
                </div>
            </div>

            {/* Employment Details */}

            <div className='card p-5 sm:p-6'>
                    <h3 className='text-base font-medium text-slate-900 mb-6 pb-4 border-b border-slate-100'>Employment Details</h3>
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm text-slate-700'>
                        <div>
                            <label className='block mb-2'>Department</label>
                            <select name="department" defaultValue={initialData?.department || ""}>
                                <option value="">Select Department</option>
                                {DEPARTMENTS.map((deptName)=>(
                                    <option key={deptName} value={deptName}>
                                            {deptName}
                                    </option>
                                ))}
                            </select>
                        </div>

                         <div>
                            <label className='block mb-2'>Position</label>
                            <input name='position' required defaultValue={initialData?.position} />
                        </div>

                         <div>
                            <label className='block mb-2'>Basic Salary</label>
                            <input name='basicSalary' type='number' required step="0.01" min='0' defaultValue={initialData?.basicSalary || 0} />
                        </div>

                        <div>
                            <label className='block mb-2'>Allowances</label>
                            <input name='allowances' type='number' required step="0.01" min='0' defaultValue={initialData?.allowances || 0} />
                        </div>

                        <div>
                            <label className='block mb-2'>Deductions</label>
                            <input name='deductions' type='number' required step="0.01" min='0' defaultValue={initialData?.deductions || 0} />
                        </div>

                        {
                            isEditMode && (
                                <div>
                                    <label className='block mb-2'>Status</label>
                                    <select name='employmentStatus' defaultValue={initialData?.employmentStatus}>
                                        <option value="ACTIVE">Active</option>
                                        <option value="INACTIVE">Inactive</option>
                                    </select>
                                </div>
                            )
                        }
                    </div>
            </div>

            {/* Account Setup */}

             <div className='card p-5 sm:p-6'>
                <h3 className=' text-base font-medium text-slate-900 mb-6 pb-4 border-b border-slate-100'>Account Setup</h3>
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm text-slate-700'>
                    <div className='sm:col-span-2'>
                        <label className='block mb-2'>Work Email</label>
                        <input type='email' name='email' required defaultValue={initialData?.email} />
                    </div>
                    {
                        !isEditMode && (
                            <div>
                                <label className='block mb-2'>Temporary Password</label>
                                <input type="password" name='password' required />
                            </div>
                        )
                    }
                    {
                        isEditMode && (
                            <div>
                                <label className='block mb-2'>Change Password</label>
                                <input type="password" name='password' placeholder='Leave blank to keep current'/>
                            </div>
                        )
                    }
                    <div>
                        <label className='block mb-2'>System Role</label>
                        <select name="role" defaultValue={initialData?.user?.role || "EMPLOYEE"}>
                            <option value="EMPLOYEE">Employee</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Button Section */}

            <div className='flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2'>
                <button type='button' className='btn-secondary' onClick={()=>(
                    onCancel ? onCancel() : navigate(-1)
                )}>
                    Cancel
                </button>
                <button type='submit' disabled={loading} className='btn-primary flex items-center justify-center'>
                    {loading && <Loader2Icon className='w-4 h-4 mr-2 animate-spin' />}
                    {isEditMode ? "Update Employee" : "Create Employee"}
                </button>
            </div>

    </form>
  )
}

export default EmployeeForm