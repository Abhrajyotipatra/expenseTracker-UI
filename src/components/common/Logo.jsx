import logo from "../../assets/logo.png";

// the app icon (wallet), the same picture as the installed app icon
function Logo({ size = 36 }) {
  return <img src={logo} width={size} height={size} alt="Logo" className="shrink-0 rounded-[10px]" />;
}

export default Logo;
