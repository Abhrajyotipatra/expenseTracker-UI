const SHIFT = { center: "translateX(-50%)", left: "translateX(-12%)", right: "translateX(-88%)" };

// a small bubble with a label and a big value. Put it inside a "relative" parent and set
// where it sits with `style` (for example { left: "50%", bottom: 40 }).
function Tip({ show, label, value, edge = "center", style }) {
  const shift = SHIFT[edge];
  return (
    <span
      role="tooltip"
      className="tip absolute z-10 text-left"
      style={{ ...style, opacity: show ? 1 : 0, visibility: show ? "visible" : "hidden", transform: `${shift} translateY(${show ? 0 : 6}px)` }}
    >
      <span className="block text-[11px] text-sub">{label}</span>
      <span className="mt-0.5 block text-base font-bold text-white">{value}</span>
    </span>
  );
}

export default Tip;
