import { LoopMascot } from './LoopMascot';

export function LoadingScreen({ label = 'Loading LearnLoop...' }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F5FD] px-4">
      <LoopMascot size={110} state="thinking" />
      <p className="mt-4 text-sm font-semibold text-[#382451] tracking-wide">{label}</p>
    </div>
  );
}
