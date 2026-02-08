import { useState } from "react"
import { cn } from "../lib/utils"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { useNavigate } from "react-router-dom"
import { Loader2, AlertCircle } from "lucide-react"
import toast, { Toaster } from "react-hot-toast"
import { UserService } from "../api/User";

import { useAuth } from "../contexts/AuthContext";
import loginLogo from "../assets/login_logo.png";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const navigate = useNavigate();
  const { checkAuth } = useAuth(); // Get checkAuth from context
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await UserService.login(formData.email, formData.password);

      if (response.success) {
        // Tokens are now stored as HttpOnly cookies by the server
        // We only need to store user data in localStorage

        // Store user data
        if (response.data?.user) {
          localStorage.setItem('userId', response.data.user.id);
          localStorage.setItem('userName', response.data.user.name);
          localStorage.setItem('userEmail', response.data.user.email);
          localStorage.setItem('userCode', response.data.user.userCode);
        }

        // Force update of auth state in context
        await checkAuth();

        toast.success('Login successful!');
        // Redirect to order management page
        navigate('/order/manage');
      } else {
        setError(response.message || 'Login failed');
        toast.error(response.message || 'Login failed');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Login failed. Please check your credentials.';
      setError(errorMessage);
      toast.error(errorMessage, {
        duration: 4000,
        position: 'top-right'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
      <form className={cn("flex flex-col gap-6", className)} {...props} onSubmit={handleLogin}>
        <div className="flex flex-col items-center gap-2 text-center">
          <img src={loginLogo} alt="M S Organics" className="h-20 w-auto mb-2 mix-blend-multiply" />
          <h3 className="text-2xl font-bold">Login to your account</h3>
          <p className="text-muted-foreground text-sm text-balance">
            Enter your email and password to login
          </p>
        </div>

        <div className="grid gap-6">
          <div className="grid gap-3">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              disabled={loading}
              autoComplete="email"
            />
          </div>
          <div className="grid gap-3">
            <div className="flex items-center">
              <Label htmlFor="password">Password</Label>
              <a
                href="#"
                className="ml-auto text-sm underline-offset-4 hover:underline"
                onClick={(e: React.MouseEvent) => e.preventDefault()}
              >
                Forgot your password?
              </a>
            </div>
            <Input
              id="password"
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              disabled={loading}
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Logging in...
              </>
            ) : (
              'Login'
            )}
          </Button>
        </div>
        {/* <div className="text-center text-sm">
          Don&apos;t have an account?{" "}
          <a href="#" className="underline underline-offset-4" onClick={(e: React.MouseEvent) => e.preventDefault()}>
            Contact Administrator
          </a>
        </div> */}
      </form>
    </>
  )
}
