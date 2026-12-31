import { useEffect, useState } from "react";

// hover on a laptop, tap on a phone. Tapping anywhere else hides the tooltip again.
export function useTip() {
  const [hot, setHot] = useState(null);

  useEffect(() => {
    if (hot === null) return;
    const away = (e) => {
      if (!e.target.closest?.("[data-tip]")) setHot(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [hot]);

  // spread these on the element that shows the tooltip
  const bind = (id) => ({
    "data-tip": "",
    onMouseEnter: () => setHot(id),
    onMouseLeave: () => setHot((h) => (h === id ? null : h)),
    onFocus: () => setHot(id),
    onBlur: () => setHot((h) => (h === id ? null : h)),
    onClick: () => setHot(id),
  });

  return { hot, bind };
}
