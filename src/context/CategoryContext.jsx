import { createContext, useContext, useEffect, useState } from "react";
import { getCategories } from "../api/categoryApi";
import { CATEGORIES } from "../utils/constants";

const CategoryContext = createContext();

// the 5 default categories plus the ones the user created
export function CategoryProvider({ children }) {
  const [custom, setCustom] = useState([]);

  const reload = () =>
    getCategories()
      .then((res) => setCustom(res.data))
      .catch((err) => console.error(err));

  useEffect(() => {
    reload();
  }, []);

  const categories = CATEGORIES.concat(custom.map((c) => ({ ...c, custom: true })));
  const getColor = (name) => categories.find((c) => c.name === name)?.color || "#94A3B8";

  return (
    <CategoryContext.Provider value={{ categories, getColor, reload }}>{children}</CategoryContext.Provider>
  );
}

export const useCategories = () => useContext(CategoryContext);
