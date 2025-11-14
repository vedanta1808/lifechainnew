import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, Lock, Database, QrCode, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto text-center">
          <div className="animate-fade-in">
            <div className="inline-block mb-6">
              <Shield className="h-20 w-20 text-primary animate-glow-pulse mx-auto" />
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
              Own Your Digital Identity
            </h1>
            <p className="text-xl md:text-2xl text-foreground/80 mb-8 max-w-3xl mx-auto">
              LifeChain transforms identity management from centralized dependence to citizen-owned trust, 
              enabling a secure and transparent future for digital credentials.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link to="/login">
                <Button size="lg" className="bg-gradient-primary hover:shadow-glow-cyan transition-all text-lg">
                  Get Started <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/features">
                <Button size="lg" variant="outline" className="border-primary/50 hover:border-primary text-lg">
                  Learn More
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Preview */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-foreground">
            Why Choose LifeChain?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Shield,
                title: "Self-Sovereign Identity",
                description: "Complete control over your digital identity with Decentralized Identifiers (DIDs)"
              },
              {
                icon: Database,
                title: "IPFS Storage",
                description: "Tamper-proof document storage on the InterPlanetary File System"
              },
              {
                icon: Lock,
                title: "Blockchain Verified",
                description: "Trustless validation using immutable blockchain technology"
              },
              {
                icon: QrCode,
                title: "Privacy First",
                description: "Share credentials securely via QR codes with granular control"
              }
            ].map((feature, index) => (
              <div
                key={index}
                className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-all animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <feature.icon className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2 text-card-foreground">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <div className="bg-card border border-primary/30 rounded-2xl p-12 max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-card-foreground">
              Ready to Take Control?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join the decentralized identity revolution and secure your digital future today.
            </p>
            <Link to="/login">
              <Button size="lg" className="bg-gradient-primary hover:shadow-glow-cyan transition-all text-lg">
                Create Your Vault
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
