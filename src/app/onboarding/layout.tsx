import { Logo } from '@/components/icons';

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="absolute top-8 flex items-center gap-2">
        <Logo className="w-10 h-10 text-primary" />
        <h1 className="font-headline text-3xl font-semibold text-primary">
          HarvestFi
        </h1>
      </div>
      {children}
    </div>
  );
}
