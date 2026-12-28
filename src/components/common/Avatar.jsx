import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";

// ImageKit makes a small copy of the photo for us, so the page loads fast
const small = (url, size) => `${url}${url.includes("?") ? "&" : "?"}tr=w-${size * 2},h-${size * 2},fo-auto`;

// round profile picture: uploaded photo, or the first letter of the name
function Avatar({ size = 34, className = "" }) {
  const { user } = useAuth();
  const { settings } = useSettings();
  const photo = settings.photoUrl;
  return (
    <div
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-nb font-semibold text-accent ${className}`}
    >
      {photo ? (
        <img src={small(photo, size)} alt="Profile" className="h-full w-full object-cover" />
      ) : (
        <span style={{ fontSize: size * 0.42 }}>{user?.userName?.[0]?.toUpperCase() || "A"}</span>
      )}
    </div>
  );
}

export default Avatar;
