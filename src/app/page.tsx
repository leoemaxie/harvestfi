import Link from 'next/link';
import {
  Sprout,
  Users,
  ShieldCheck,
  TrendingUp,
  Landmark,
  Recycle,
  GitBranch,
  Cpu,
  Feather,
  Twitter,
  Github,
  Linkedin
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons';
import Image from 'next/image';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between h-16 px-4 md:px-8 border-b bg-background/80 backdrop-blur-sm">
        <Link href="/" className="flex items-center gap-2">
          <Logo className="w-8 h-8 text-primary" />
          <span className="font-headline text-2xl font-semibold text-primary">
            HarvestFi
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/login">Log In</Link>
          </Button>
          <Button asChild className="bg-accent hover:bg-accent/90">
            <Link href="/signup">Get Started</Link>
          </Button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 md:py-32 text-center bg-card">
          <div className="container mx-auto px-4">
            <h1 className="font-headline text-5xl md:text-7xl font-bold text-primary tracking-tight">
              Empowering Farmers, Connecting Investors, Growing Together
            </h1>
            <p className="mt-6 text-lg md:text-xl max-w-3xl mx-auto text-muted-foreground">
              A decentralized platform connecting agricultural projects with global investors through transparent, low-cost tokenization on the Hedera network.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button size="lg" asChild className="font-headline text-lg">
                <Link href="/signup">Get Started</Link>
              </Button>
            </div>
             <div className="mt-16">
              <Image 
                src="https://picsum.photos/seed/demo/1200/600"
                alt="HarvestFi App Demo"
                width={1200}
                height={600}
                className="rounded-lg shadow-2xl mx-auto"
                data-ai-hint="app dashboard"
              />
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-20 md:py-24">
          <div className="container mx-auto px-4">
            <h2 className="font-headline text-4xl text-center font-bold mb-12">
              How It Works
            </h2>
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div className="flex flex-col items-center">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  <Sprout className="w-10 h-10 text-primary" />
                </div>
                <h3 className="font-headline text-2xl font-semibold mb-2">1. Farmers Tokenize</h3>
                <p className="text-muted-foreground">
                  Farmers list their harvests, and our AI advisor helps them create a realistic funding goal. The harvest is then tokenized on Hedera.
                </p>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  <Users className="w-10 h-10 text-primary" />
                </div>
                <h3 className="font-headline text-2xl font-semibold mb-2">2. Investors Fund</h3>
                <p className="text-muted-foreground">
                  Investors browse the marketplace, assess risk with our AI index, and purchase harvest tokens to fund the projects they believe in.
                </p>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  <ShieldCheck className="w-10 h-10 text-primary" />
                </div>
                <h3 className="font-headline text-2xl font-semibold mb-2">3. Shared Harvest</h3>
                <p className="text-muted-foreground">
                  After a successful harvest, investors can redeem their tokens for a return or the equivalent produce, sharing in the farm's success.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Core Features Section */}
        <section className="py-20 md:py-24 bg-card">
          <div className="container mx-auto px-4">
            <h2 className="font-headline text-4xl text-center font-bold mb-12">
              Core Features
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <FeatureCard
                icon={<Cpu className="w-8 h-8 text-primary" />}
                title="AI Funding Advisor"
                description="Our AI suggests realistic funding goals for farmers based on crop type, historical data, and market conditions."
              />
              <FeatureCard
                icon={<GitBranch className="w-8 h-8 text-primary" />}
                title="Hedera Tokenization"
                description="Low-cost, eco-friendly tokenization of harvests on the Hedera network ensures speed and scalability."
              />
              <FeatureCard
                icon={<Landmark className="w-8 h-8 text-primary" />}
                title="Investor Marketplace"
                description="A transparent marketplace with risk ratings, reputation scores, and verification badges to inform your investment."
              />
              <FeatureCard
                icon={<TrendingUp className="w-8 h-8 text-primary" />}
                title="Reputation Score"
                description="A weighted score incentivizes accountability and long-term trust between farmers and investors."
              />
               <FeatureCard
                icon={<Feather className="w-8 h-8 text-primary" />}
                title="Auditable Smart Contracts"
                description="Every funding round generates a hash record on Hedera, viewable in-app for complete transparency."
              />
               <FeatureCard
                icon={<Recycle className="w-8 h-8 text-primary" />}
                title="Green Rewards"
                description="Farmers using eco-friendly practices earn a 'Green Badge,' and investors are rewarded for funding them."
              />
            </div>
          </div>
        </section>

        {/* Impact Section - This is a placeholder, will be dynamic */}
        <section className="py-20 md:py-24 text-center">
          <div className="container mx-auto px-4">
             <h2 className="font-headline text-4xl text-center font-bold mb-4">
              Join the Movement
            </h2>
             <p className="mt-4 text-lg md:text-xl max-w-3xl mx-auto text-muted-foreground">
               Are you a farmer seeking funding, an investor looking for impact, or an organization wanting to support agriculture?
            </p>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
               <Button size="lg" variant="outline" asChild className="font-headline text-lg h-14">
                <Link href="/signup?role=farmer">I am a Farmer</Link>
              </Button>
               <Button size="lg" asChild className="font-headline text-lg h-14 bg-accent hover:bg-accent/90">
                 <Link href="/signup?role=investor">I am an Investor</Link>
              </Button>
               <Button size="lg" variant="outline" asChild className="font-headline text-lg h-14">
                 <Link href="/signup?role=admin">I am an Admin</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
       <footer className="bg-card border-t">
        <div className="container mx-auto py-8 px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <p className="text-sm text-muted-foreground">
                &copy; {new Date().getFullYear()} HarvestFi. Built for the modern hackathon.
              </p>
            </div>
            <div className="flex space-x-4">
              <Link href="#" className="text-muted-foreground hover:text-primary">
                <Twitter className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                <Github className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                <Linkedin className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}


function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-background p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <div className="mb-4">{icon}</div>
      <h3 className="font-headline text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
