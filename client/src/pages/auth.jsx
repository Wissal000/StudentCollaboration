import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { Mail, Lock, User, Eye, EyeOff, Loader2 } from "lucide-react";

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const BASE_URL = "http://localhost:4000/api";

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async () =>
    axios.post(
      `${BASE_URL}/users/login`,
      { email: form.email, password: form.password },
      { withCredentials: true },
    );

  const handleRegister = async () =>
    axios.post(`${BASE_URL}/users/register`, form, { withCredentials: true });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await handleLogin();
        toast.success("Welcome back!");
      } else {
        await handleRegister();
        toast.success("Account created successfully!");
      }
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
      {/* FULLSCREEN BACKGROUND IMAGE */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/akhawayn.png')" }}
      >
        <div className="absolute inset-0 bg-green-800/40"></div>{" "}
        {/* optional overlay for soft tint */}
      </div>

      {/* MAIN CARD */}
      <Card className="relative w-full max-w-md bg-white/70 backdrop-blur-md border border-white/40 shadow-lg rounded-3xl p-8 z-10">
        <CardHeader className="pb-4">
          <CardTitle className="text-center text-gray-900 text-3xl font-bold font-serif">
            {isLogin ? "Sign In" : "Create Account"}
          </CardTitle>
          <p className="text-center text-gray-700 mt-2 text-sm">
            Stay connected with your classmates and manage your study groups.
          </p>
        </CardHeader>

        {/* TOP BANNER IMAGE */}
        <div className="flex justify-center mb-6">
          <img
            src="/PortalPic.png"
            alt="Portal"
            className="w-72 h-32 object-contain rounded-xl shadow-md"
          />
        </div>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="relative flex items-center">
                <User className="absolute left-3 text-gray-500" />
                <Input
                  name="name"
                  placeholder="Full Name"
                  onChange={handleChange}
                  required
                  className="pl-10 bg-white/50 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-300 rounded-lg"
                />
              </div>
            )}

            <div className="relative flex items-center">
              <Mail className="absolute left-3 text-gray-500" />
              <Input
                name="email"
                type="email"
                placeholder="Email"
                onChange={handleChange}
                required
                className="pl-10 bg-white/50 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-300 rounded-lg"
              />
            </div>

            <div className="relative flex items-center">
              <Lock className="absolute left-3 text-gray-500" />
              <Input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                onChange={handleChange}
                required
                className="pl-10 pr-10 bg-white/50 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-300 rounded-lg"
              />
              <div
                className="absolute right-3 cursor-pointer text-gray-500 hover:text-gray-700 transition"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </div>
            </div>

            <Button
              className="w-full mt-2 font-semibold flex items-center justify-center gap-2 bg-green-800 hover:bg-green-600 text-white rounded-lg transition"
              disabled={loading}
            >
              {loading && <Loader2 className="animate-spin h-4 w-4" />}
              {isLogin ? "Sign In" : "Register"}
            </Button>
          </form>

          <p className="text-sm text-center text-gray-700 mt-6">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <span
              onClick={() => setIsLogin(!isLogin)}
              className="ml-1 underline cursor-pointer hover:text-gray-900 transition"
            >
              {isLogin ? "Sign Up" : "Sign In"}
            </span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default Auth;
