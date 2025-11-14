import { Shield, Database, Lock, QrCode, Globe, Zap } from "lucide-react";
import Navbar from "@/components/Navbar";

const Features = () => {
  const features = [
    {
      icon: Shield,
      title: "Decentralized Identifiers (DIDs)",
      description: "Take full ownership of your digital identity with self-sovereign DIDs. No central authority controls your credentials—only you do.",
      benefits: ["Complete control", "Privacy-first", "Portable across platforms"]
    },
    {
      icon: Database,
      title: "IPFS Storage",
      description: "Your documents are stored on the InterPlanetary File System, ensuring tamper-proof, distributed storage that can't be manipulated or lost.",
      benefits: ["Immutable records", "Decentralized storage", "Always accessible"]
    },
    {
      icon: Lock,
      title: "Blockchain Verification",
      description: "Every credential is verified and recorded on the blockchain, providing trustless validation without intermediaries.",
      benefits: ["Cryptographic security", "Transparent verification", "Instant validation"]
    },
    {
      icon: QrCode,
      title: "Privacy-First Sharing",
      description: "Share your credentials securely via QR codes. You control what to share, when to share, and with whom.",
      benefits: ["Selective disclosure", "Revocable access", "Audit trail"]
    },
    {
      icon: Globe,
      title: "Universal Compatibility",
      description: "Built on open standards, LifeChain works seamlessly across different platforms and services worldwide.",
      benefits: ["Open standards", "Cross-platform", "Future-proof"]
    },
    {
      icon: Zap,
      title: "Instant Verification",
      description: "Verifiers can instantly check the authenticity of your credentials using blockchain technology, eliminating fraud.",
      benefits: ["Real-time checks", "Zero trust needed", "Anti-counterfeit"]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />
      
      <div className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16 animate-fade-in">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent">
              Powerful Features for Digital Identity
            </h1>
            <p className="text-xl text-foreground/80 max-w-3xl mx-auto">
              LifeChain combines cutting-edge Web3 technology to deliver a secure, 
              private, and user-controlled identity management system.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-card border border-primary/30 rounded-xl p-6 hover:border-primary/60 transition-all animate-slide-up hover:shadow-glow-cyan"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="bg-primary/10 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="h-7 w-7 text-primary" />
                </div>
                
                <h3 className="text-xl font-semibold mb-3 text-card-foreground">
                  {feature.title}
                </h3>
                
                <p className="text-muted-foreground mb-4">
                  {feature.description}
                </p>
                
                <ul className="space-y-2">
                  {feature.benefits.map((benefit, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-foreground/80">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-16 bg-card border border-primary/30 rounded-2xl p-8 text-center animate-slide-up">
            <h2 className="text-2xl font-bold mb-4 text-card-foreground">
              Ready to Experience the Future?
            </h2>
            <p className="text-muted-foreground mb-6">
              Join thousands of users who have taken control of their digital identity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Features;
