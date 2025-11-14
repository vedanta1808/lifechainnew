import { Shield, Target, Users, Zap } from "lucide-react";
import Navbar from "@/components/Navbar";

const About = () => {
  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />
      
      <div className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-16 animate-fade-in">
            <Shield className="h-20 w-20 text-primary mx-auto mb-6 animate-glow-pulse" />
            <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
              About LifeChain
            </h1>
            <p className="text-xl text-foreground/80 leading-relaxed">
              Transforming identity management from centralized dependence to citizen-owned trust, 
              enabling a secure and transparent future for digital credentials.
            </p>
          </div>

          {/* Mission */}
          <div className="bg-card border border-primary/30 rounded-2xl p-8 mb-8 animate-slide-up">
            <div className="flex items-center gap-3 mb-4">
              <Target className="h-8 w-8 text-primary" />
              <h2 className="text-2xl font-bold text-card-foreground">Our Mission</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              LifeChain's mission is to empower individuals with complete ownership and control over 
              their digital identities. We believe that identity is a fundamental human right that 
              should never be controlled by centralized authorities vulnerable to breaches, manipulation, 
              or misuse. Through blockchain technology, decentralized identifiers (DIDs), and IPFS storage, 
              we're building a future where every citizen owns their credentials and can share them 
              securely on their own terms.
            </p>
          </div>

          {/* Problem We Solve */}
          <div className="bg-card border border-primary/30 rounded-2xl p-8 mb-8 animate-slide-up" style={{ animationDelay: "0.1s" }}>
            <h2 className="text-2xl font-bold mb-4 text-card-foreground">The Problem We Solve</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                Current identity systems rely on centralized databases that create critical vulnerabilities:
              </p>
              <ul className="space-y-2 ml-4">
                <li className="flex gap-2">
                  <span className="text-primary">•</span>
                  <span><strong className="text-foreground">Data Breaches:</strong> Centralized databases are prime targets for hackers, 
                  putting millions of identities at risk</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-primary">•</span>
                  <span><strong className="text-foreground">Manipulation:</strong> Single points of control can alter or falsify 
                  credentials without detection</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-primary">•</span>
                  <span><strong className="text-foreground">Privacy Invasion:</strong> Citizens have no control over how their 
                  data is accessed or shared</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-primary">•</span>
                  <span><strong className="text-foreground">Lack of Portability:</strong> Credentials are locked within 
                  specific systems and cannot be easily shared</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Our Solution */}
          <div className="bg-card border border-primary/30 rounded-2xl p-8 mb-8 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="flex items-center gap-3 mb-4">
              <Zap className="h-8 w-8 text-primary" />
              <h2 className="text-2xl font-bold text-card-foreground">Our Solution</h2>
            </div>
            <p className="text-muted-foreground mb-4">
              LifeChain leverages cutting-edge Web3 technology to create a trustless, transparent ecosystem:
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  title: "Blockchain Verification",
                  desc: "Immutable record-keeping ensures credentials cannot be tampered with"
                },
                {
                  title: "IPFS Storage",
                  desc: "Decentralized storage means no single point of failure"
                },
                {
                  title: "DIDs",
                  desc: "Self-sovereign identifiers give you complete control"
                },
                {
                  title: "Privacy First",
                  desc: "Share only what you want, when you want, with whom you want"
                }
              ].map((item, i) => (
                <div key={i} className="bg-background border border-border rounded-lg p-4">
                  <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Impact */}
          <div className="bg-card border border-primary/30 rounded-2xl p-8 animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <div className="flex items-center gap-3 mb-4">
              <Users className="h-8 w-8 text-primary" />
              <h2 className="text-2xl font-bold text-card-foreground">Societal Impact</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              By decentralizing identity management, LifeChain promotes digital trust and transparency 
              across society. Citizens can confidently share verified credentials for employment, 
              education, healthcare, and government services—all while maintaining privacy and security. 
              This transformation reduces fraud, streamlines verification processes, and empowers individuals 
              to take control of their digital lives in an increasingly connected world.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
