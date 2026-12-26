import ProfileCard from "../components/settings/ProfileCard";
import ChangePasswordForm from "../components/settings/ChangePasswordForm";
import CategoriesCard from "../components/settings/CategoriesCard";

function Settings() {
  return (
    <>
      <h1 className="text-[26px] font-semibold">Settings</h1>
      <ProfileCard />
      <ChangePasswordForm />
      <CategoriesCard />
    </>
  );
}

export default Settings;
