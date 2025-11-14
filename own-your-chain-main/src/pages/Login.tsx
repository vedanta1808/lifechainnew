/**
 * Enhanced Login Page
 * Supports multiple authentication methods:
 * - Password authentication
 * - WebAuthn (Biometric) authentication
 * - Face recognition authentication
 */

import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Shield,
  Mail,
  Lock,
  Fingerprint,
  Camera,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import FaceRecognition from "@/components/FaceRecognition";
import BiometricFallback from "@/components/BiometricFallback";
import {
  registerWebAuthn,
  authenticateWebAuthn,
  hasWebAuthnCredential,
  getStoredWebAuthnCredential,
  storeWebAuthnCredential,
  isWebAuthnSupported,
} from "@/utils/webauthn";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasWebAuthn, setHasWebAuthn] = useState(false);
  const [hasFaceRecognition, setHasFaceRecognition] = useState(false);
  const [showBiometricFallback, setShowBiometricFallback] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const authStatus = localStorage.getItem("isAuthenticated");
    if (authStatus === "true") {
      navigate("/dashboard");
    }

    // Check for existing WebAuthn credential
    setHasWebAuthn(hasWebAuthnCredential());

    // Check for existing face recognition
    const faceDescriptor = localStorage.getItem("face_descriptor");
    setHasFaceRecognition(!!faceDescriptor);
  }, [navigate]);

  // Password authentication handler
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password || (!isLogin && !username)) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);

    // Simulate authentication delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // In production, verify credentials with backend
    localStorage.setItem("isAuthenticated", "true");
    localStorage.setItem("userEmail", email);
    if (!isLogin) {
      localStorage.setItem("username", username);
    }

    setIsLoading(false);
    toast.success(isLogin ? "Welcome back!" : "Account created successfully!");
    navigate("/dashboard");
  };

  // WebAuthn registration handler
  const handleWebAuthnRegister = async () => {
    if (!isWebAuthnSupported()) {
      toast.error("WebAuthn is not supported in this browser");
      return;
    }

    if (!email || !username) {
      toast.error("Please enter email and username first");
      return;
    }

    setIsLoading(true);
    try {
      const credential = await registerWebAuthn(username);
      storeWebAuthnCredential(credential);
      setHasWebAuthn(true);
      toast.success("Biometric authentication registered successfully!");
      
      // Auto-login after registration
      await handleWebAuthnLogin();
    } catch (error: any) {
      toast.error(error.message || "Failed to register biometric authentication");
    } finally {
      setIsLoading(false);
    }
  };

  // WebAuthn authentication handler
  const handleWebAuthnLogin = async () => {
    if (!isWebAuthnSupported()) {
      toast.error("WebAuthn is not supported in this browser");
      return;
    }

    const credential = getStoredWebAuthnCredential();
    if (!credential) {
      toast.error("No biometric credential found. Please register first.");
      return;
    }

    setIsLoading(true);
    try {
      const success = await authenticateWebAuthn(credential.id);
      if (success) {
        localStorage.setItem("isAuthenticated", "true");
        toast.success("Biometric authentication successful!");
        navigate("/dashboard");
      } else {
        // Show fallback on failure
        setShowBiometricFallback(true);
        toast.error("Biometric authentication failed. Please use fallback option.");
      }
    } catch (error: any) {
      // Show fallback on error
      setShowBiometricFallback(true);
      toast.error(error.message || "Biometric authentication failed. Please use fallback option.");
    } finally {
      setIsLoading(false);
    }
  };

  // Face recognition success handler
  const handleFaceRecognitionSuccess = () => {
    if (isLogin) {
      localStorage.setItem("isAuthenticated", "true");
      toast.success("Face recognition successful!");
      navigate("/dashboard");
    } else {
      setHasFaceRecognition(true);
      toast.success("Face registered successfully!");
    }
  };

  // Face recognition error handler
  const handleFaceRecognitionError = (error: string) => {
    toast.error(error);
    // Show fallback on face recognition failure
    if (isLogin) {
      setShowBiometricFallback(true);
    }
  };

  // Biometric fallback success handler
  const handleBiometricFallbackSuccess = (data: {
    email: string;
    username: string;
    walletAddress: string;
  }) => {
    localStorage.setItem("isAuthenticated", "true");
    localStorage.setItem("userEmail", data.email);
    localStorage.setItem("username", data.username);
    localStorage.setItem("walletAddress", data.walletAddress);
    toast.success("Account created successfully!");
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />

      <div className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="bg-card border-primary/30 animate-fade-in">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4">
                <Shield className="h-16 w-16 text-primary animate-glow-pulse" />
              </div>
              <CardTitle className="text-2xl text-card-foreground">
                {isLogin ? "Welcome Back" : "Create Your Vault"}
              </CardTitle>
              <CardDescription>
                {isLogin
                  ? "Sign in to access your decentralized identity vault"
                  : "Start your journey to self-sovereign identity"}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Tabs defaultValue="password" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="password">
                    <Lock className="h-4 w-4 mr-2" />
                    Password
                  </TabsTrigger>
                  <TabsTrigger value="biometric" disabled={!isWebAuthnSupported()}>
                    <Fingerprint className="h-4 w-4 mr-2" />
                    Biometric
                  </TabsTrigger>
                  <TabsTrigger value="face">
                    <Camera className="h-4 w-4 mr-2" />
                    Face
                  </TabsTrigger>
                </TabsList>

                {/* Password Authentication Tab */}
                <TabsContent value="password" className="space-y-4 mt-4">
                  <form onSubmit={handlePasswordSubmit}>
                    <div className="space-y-4">
                      {!isLogin && (
                        <div className="space-y-2">
                          <Label htmlFor="username">Username</Label>
                          <Input
                            id="username"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="bg-background border-border focus:border-primary"
                          />
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="pl-10 bg-background border-border focus:border-primary"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="pl-10 bg-background border-border focus:border-primary"
                          />
                        </div>
                      </div>

                      <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-gradient-primary hover:shadow-glow-cyan transition-all"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            {isLogin ? "Signing in..." : "Creating account..."}
                          </>
                        ) : (
                          isLogin ? "Sign In" : "Create Account"
                        )}
                      </Button>
                    </div>
                  </form>
                </TabsContent>

                {/* WebAuthn Biometric Authentication Tab */}
                <TabsContent value="biometric" className="space-y-4 mt-4">
                  {!isWebAuthnSupported() ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        WebAuthn is not supported in this browser. Please use a
                        modern browser with biometric support.
                      </p>
                    </div>
                  ) : isLogin ? (
                    <div className="space-y-4">
                      {hasWebAuthn ? (
                        <div className="space-y-4">
                          <p className="text-sm text-muted-foreground text-center">
                            Use your biometric (fingerprint/face) to authenticate
                          </p>
                          <Button
                            onClick={handleWebAuthnLogin}
                            disabled={isLoading}
                            className="w-full bg-gradient-primary hover:shadow-glow-cyan"
                          >
                            {isLoading ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Authenticating...
                              </>
                            ) : (
                              <>
                                <Fingerprint className="h-4 w-4 mr-2" />
                                Authenticate with Biometric
                              </>
                            )}
                          </Button>
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-muted-foreground mb-4">
                            No biometric credential registered. Please register
                            first or use password authentication.
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="webauthn-username">Username</Label>
                        <Input
                          id="webauthn-username"
                          placeholder="Enter your username"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className="bg-background border-border focus:border-primary"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="webauthn-email">Email</Label>
                        <Input
                          id="webauthn-email"
                          type="email"
                          placeholder="Enter your email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="bg-background border-border focus:border-primary"
                        />
                      </div>
                      <Button
                        onClick={handleWebAuthnRegister}
                        disabled={isLoading || !username || !email}
                        className="w-full bg-gradient-primary hover:shadow-glow-cyan"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Registering...
                          </>
                        ) : (
                          <>
                            <Fingerprint className="h-4 w-4 mr-2" />
                            Register Biometric
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </TabsContent>

                {/* Face Recognition Tab */}
                <TabsContent value="face" className="space-y-4 mt-4">
                  {showBiometricFallback ? (
                    <BiometricFallback
                      onSuccess={handleBiometricFallbackSuccess}
                      onCancel={() => setShowBiometricFallback(false)}
                    />
                  ) : (
                    <FaceRecognition
                      onSuccess={handleFaceRecognitionSuccess}
                      onError={handleFaceRecognitionError}
                      mode={isLogin ? "authenticate" : "register"}
                    />
                  )}
                </TabsContent>
              </Tabs>

              {/* Biometric Fallback for WebAuthn */}
              {showBiometricFallback && (
                <div className="mt-4">
                  <BiometricFallback
                    onSuccess={handleBiometricFallbackSuccess}
                    onCancel={() => setShowBiometricFallback(false)}
                  />
                </div>
              )}
            </CardContent>

            <CardFooter className="flex flex-col gap-4">
              <Separator />
              <p className="text-sm text-muted-foreground text-center">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-primary hover:underline"
                >
                  {isLogin ? "Sign up" : "Sign in"}
                </button>
              </p>
            </CardFooter>
          </Card>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
