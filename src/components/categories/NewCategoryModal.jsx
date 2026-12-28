import CategoryForm from "./CategoryForm";

function NewCategoryModal({ onClose, onAdded }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#050814]/65 p-6 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog" onClick={(e) => e.stopPropagation()}
        aria-modal="true"
        aria-labelledby="category-dialog-title"
        className="max-h-full w-full max-w-[480px] overflow-y-auto"
      >
        <h2 id="category-dialog-title" className="text-[22px] font-semibold">
          New Category
        </h2>
        <div className="mt-3 rounded-2xl border border-white/10 bg-panel p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
          <CategoryForm
            onCancel={onClose}
            onAdded={(name) => {
              onAdded(name);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default NewCategoryModal;
