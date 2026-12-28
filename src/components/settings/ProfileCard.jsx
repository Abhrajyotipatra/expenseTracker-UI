import { useState } from "react";
import { removePhoto, uploadPhoto } from "../../api/profileApi";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import Avatar from "../common/Avatar";
import GlassCard from "../common/GlassCard";

const SIDE = 400;

// square crop, 400px, jpeg: a few KB instead of a big phone photo
const shrink = (file) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = SIDE;
      canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, SIDE, SIDE);
      URL.revokeObjectURL(img.src);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not read this image"))), "image/jpeg", 0.85);
    };
    img.onerror = () => reject(new Error("Could not read this image"));
    img.src = URL.createObjectURL(file);
  });

function ProfileCard() {
  const { user } = useAuth();
  const { settings, patch } = useSettings();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const res = await uploadPhoto(await shrink(file));
      patch({ photoUrl: res.data.photoUrl });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Could not upload the photo.");
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    setError("");
    setBusy(true);
    try {
      await removePhoto();
      patch({ photoUrl: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Could not remove the photo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <GlassCard className="mt-5 p-6">
      <h2 className="mb-4 text-base font-semibold">Profile</h2>
      {error && <p className="mb-3 text-danger">{error}</p>}

      <div className="mb-5 flex flex-wrap items-center gap-4">
        <Avatar size={64} />
        <label className={`relative rounded-lg border border-[#2a3550] bg-white/5 px-3.5 py-2 text-sm focus-within:outline-2 ${busy ? "opacity-60" : "cursor-pointer"}`}>
          {busy ? "Please wait..." : "Upload photo"}
          <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={handlePhoto} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
        </label>
        {settings.photoUrl && (
          <button type="button" disabled={busy} onClick={handleRemove} className="btn-ghost !px-3.5 !py-2 !text-danger">
            Remove photo
          </button>
        )}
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
