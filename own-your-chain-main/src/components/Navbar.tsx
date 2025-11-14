import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, LogOut } from "lucide-react";
import { useState, useEffect } from "react";

const Navbar = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const authStatus = localStorage.getItem("isAuthenticated");
    setIsAuthenticated(authStatus === "true");
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    setIsAuthenticated(false);
    navigate("/");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-lg">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <Shield className="h-8 w-8 text-primary group-hover:drop-shadow-glow-cyan transition-all" />
          <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            LifeChain
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <Link to="/features" className="text-foreground/80 hover:text-primary transition-colors">
            Features
          </Link>
          <Link to="/verification" className="text-foreground/80 hover:text-primary transition-colors">
            Verify
          </Link>
          <Link to="/about" className="text-foreground/80 hover:text-primary transition-colors">
            About
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/dashboard">
                <Button variant="outline" className="border-primary/50 hover:border-primary">
                  Dashboard
                </Button>
              </Link>
              <Button
                onClick={handleLogout}
                variant="ghost"
                size="icon"
                className="text-foreground/80 hover:text-destructive"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button className="bg-gradient-primary hover:shadow-glow-cyan transition-all">
                Get Started
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
