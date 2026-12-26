import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import GlassCard from "../common/GlassCard";

function ProfileCard() {
  const { user } = useAuth();
  const [photo, setPhoto] = useState("");

  // the photo is only previewed on screen, there is no backend for it yet
  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (file) setPhoto(URL.createObjectURL(file));
  };

  return (
    <GlassCard className="mt-5 max-w-[520px] p-6">
      <h2 className="mb-4 text-base font-semibold">Profile</h2>

      <div className="mb-5 flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-900 text-2xl font-bold text-accent">
          {photo ? (
            <img src={photo} alt="Profile" className="h-16 w-16 object-cover" />
          ) : (
            <span>{user?.userName?.charAt(0).toUpperCase()}</span>
          )}
        </div>
        <label className="relative cursor-pointer rounded-lg border border-[#2a3550] bg-white/5 px-3.5 py-2 text-sm focus-within:outline-2">
          Upload photo
          <input
            type="file"
            accept="image/*"
            onChange={handlePhoto}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
      </div>

      <div className="mb-3">
        <div className="text-xs text-sub">Name</div>
        <div className="mt-0.5 text-[15px]">{user?.userName}</div>
      </div>
      <div>
        <div className="text-xs text-sub">Email</div>
        <div className="mt-0.5 text-[15px]">{user?.email}</div>
      </div>
    </GlassCard>
  );
}

export default ProfileCard;
