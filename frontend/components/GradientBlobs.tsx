export default function GradientBlobs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="animate-blob absolute -top-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-accent-violet/30 blur-3xl" />
      <div className="animate-blob-slow absolute top-10 right-[-6rem] h-[26rem] w-[26rem] rounded-full bg-accent-fuchsia/25 blur-3xl" />
      <div className="animate-blob absolute bottom-[-8rem] left-1/3 h-[24rem] w-[24rem] rounded-full bg-indigo-500/20 blur-3xl" />
    </div>
  );
}
