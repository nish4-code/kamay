export default function Loading() {
  return (
    <div role="status" aria-label="Cargando" className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-[#E4E4E7]">
      <div className="h-full w-1/3 animate-[kamay-load_0.9s_ease-in-out_infinite] bg-[#0A0A0A]" />
      <style>{`@keyframes kamay-load{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}`}</style>
    </div>
  );
}
