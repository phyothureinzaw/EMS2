import { useState } from "react"
import Loading from "../components/Loading";
import { Lock } from "lucide-react";
import ProfileForm from "../components/ProfileForm";
import ChangePasswordModal from "../components/ChangePasswordModal";
import { useGetProfileQuery } from "../store/api/apiSlice";

const Setting = () => {

  const { data: profile, isLoading, refetch } = useGetProfileQuery();
  const [showPasswordModal,setShowPasswordModal] = useState(false);

  if(isLoading) return <Loading />

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account and preferences</p>
      </div>

      {profile && <ProfileForm initialData={profile} onSuccess={refetch} />}

      {/* Change Password Trigger */}
      <div className="card max-w-md p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-100 rounded-lg">
              <Lock className="w-5 h-5 text-slate-600"/>
          </div>
          <div>
              <p className="font-medium text-slate-900">Password</p>
              <p className="text-xs text-slate-500">Update your account password</p>
          </div>
        </div>
        <button onClick={()=>setShowPasswordModal(true)} className="btn-secondary text-sm">
            Change
        </button>
      </div>
      <ChangePasswordModal open={showPasswordModal} onClose={()=>setShowPasswordModal(false)} />
    </div>
  )
}

export default Setting