export default function AuthCard({ title, children, className = "" }) {
  return (
    <div className={`relative w-full max-w-md p-10 bg-gray-900/80 backdrop-blur-xl border border-cyan-800/50 rounded-3xl shadow-2xl shadow-cyan-500/20 ${className}`}>
      {children}
    </div>
  );
}