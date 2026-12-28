import { Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LockProvider } from "../../context/LockContext";
import { ExpenseModalProvider } from "../../context/ExpenseModalContext";
import { CategoryProvider } from "../../context/CategoryContext";
import { ToastProvider } from "../../context/ToastContext";
import { SettingsProvider } from "../../context/SettingsContext";
import { NotificationProvider } from "../../context/NotificationContext";
import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";
import TopBar from "./TopBar";
import AddExpenseModal from "../expenses/AddExpenseModal";

function AppLayout() {
  const { user } = useAuth();
  // key: switching account starts everything fresh (settings, categories, notifications, lock)
  return (
    <SettingsProvider key={user?._id}>
    <LockProvider>
    <NotificationProvider>
    <CategoryProvider>
    <ToastProvider>
    <ExpenseModalProvider>
      <div className="flex h-screen flex-col overflow-hidden md:flex-row">
        <Sidebar />
        <MobileNav />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <TopBar />
          <main className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 pb-28 md:px-6 md:pt-2 md:pb-6">
            <Outlet />
          </main>
        </div>
      </div>
      <AddExpenseModal />
    </ExpenseModalProvider>
    </ToastProvider>
    </CategoryProvider>
    </NotificationProvider>
    </LockProvider>
    </SettingsProvider>
  );
}

export default AppLayout;
