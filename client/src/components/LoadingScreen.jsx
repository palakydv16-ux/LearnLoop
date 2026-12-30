import { LoopMascot } from './LoopMascot';

export function LoadingScreen({ label = 'Loading LearnLoop...' }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F5F1FA] px-4">
      <LoopMascot size={88} state="thinking" />
      <p className="mt-3 text-sm font-medium text-[#382451]">{label}</p>
    </div>
  );
}
