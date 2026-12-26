import { Outlet } from "react-router-dom";
import { ExpenseModalProvider } from "../../context/ExpenseModalContext";
import { CategoryProvider } from "../../context/CategoryContext";
import { ToastProvider } from "../../context/ToastContext";
import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";
import AddExpenseModal from "../expenses/AddExpenseModal";

function AppLayout() {
  return (
    <CategoryProvider>
    <ToastProvider>
    <ExpenseModalProvider>
      <div className="flex h-screen flex-col overflow-hidden md:flex-row">
        <Sidebar />
        <MobileNav />
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 pb-28 md:p-6">
          <Outlet />
        </main>
      </div>
      <AddExpenseModal />
    </ExpenseModalProvider>
    </ToastProvider>
    </CategoryProvider>
  );
}

export default AppLayout;
