import { createContext, useContext, useState } from "react";

const ExpenseModalContext = createContext();

export function ExpenseModalProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [expense, setExpense] = useState(null); // null = add, object = edit
  const [version, setVersion] = useState(0); // pages refetch when this changes

  const openAdd = () => {
    setExpense(null);
    setOpen(true);
  };

  const openEdit = (item) => {
    setExpense(item);
    setOpen(true);
  };

  const close = () => setOpen(false);

  const refresh = () => setVersion((v) => v + 1);

  return (
    <ExpenseModalContext.Provider
      value={{ open, expense, version, openAdd, openEdit, close, refresh }}
    >
      {children}
    </ExpenseModalContext.Provider>
  );
}

export const useExpenseModal = () => useContext(ExpenseModalContext);
