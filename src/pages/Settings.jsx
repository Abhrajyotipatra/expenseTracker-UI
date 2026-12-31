import ProfileCard from "../components/settings/ProfileCard";
import ChangePasswordForm from "../components/settings/ChangePasswordForm";
import CategoriesCard from "../components/settings/CategoriesCard";
import NotificationsCard from "../components/settings/NotificationsCard";
import AppearanceCard from "../components/settings/AppearanceCard";
import AppLockCard from "../components/settings/AppLockCard";
import BackupCard from "../components/settings/BackupCard";
import { SettingsSkeleton } from "../components/common/Skeletons";
import { useSettings } from "../context/SettingsContext";

function Settings() {
  const { loaded } = useSettings();
  if (!loaded) return <SettingsSkeleton />;
  return (
    <>
      <h1 className="text-[26px] font-semibold">Settings</h1>
      <ProfileCard />
      <AppearanceCard />
      <NotificationsCard />
      <AppLockCard />
      <ChangePasswordForm />
      <CategoriesCard />
      <BackupCard />
    </>
  );
}

export default Settings;
