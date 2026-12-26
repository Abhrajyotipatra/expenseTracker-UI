import { useState } from "react";
import GlassCard from "../common/GlassCard";

const LABELS = ["Weak", "Weak", "Fair", "Good", "Strong"];
const FILLS = ["#DC2626", "#DC2626", "#F59E0B", "#2DD4BF", "#10B981"];
const TEXTS = ["#FCA5A5", "#FCA5A5", "#FCD34D", "#5EEAD4", "#6EE7B7"];

function getStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");

  const score = getStrength(newPassword);

  // the backend has no change-password API yet
  const handleUpdate = () => {
    setMessage("Change password is not available yet.");
  };

  return (
    <GlassCard className="mt-5 max-w-[520px] p-6">
      <h2 className="mb-4 text-base font-semibold">Change Password</h2>

      <label className="mb-4 block">
        <span className="text-sm font-medium text-soft">Current password</span>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="field mt-1.5"
        />
      </label>

      <label className="mb-2.5 block">
        <span className="text-sm font-medium text-soft">New password</span>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="field mt-1.5"
        />
      </label>

      <div className="mb-1.5 flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-1.5 flex-1 rounded-sm"
            style={{ background: newPassword && i < Math.max(1, score) ? FILLS[score] : "#243049" }}
          />
        ))}
      </div>
      <div className="mb-5 text-[13px]" style={{ color: newPassword ? TEXTS[score] : "#94A3B8" }}>
        {newPassword ? LABELS[score] : "Type a new password"}
      </div>

      <button type="button" onClick={handleUpdate} className="btn-primary">
        Update password
      </button>
      {message && <p className="mt-3 text-[13px] text-danger">{message}</p>}
    </GlassCard>
  );
}

export default ChangePasswordForm;
