import AuthForm from '@/components/auth/AuthForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f1624]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-white mb-2">Welcome back</h1>
          <p className="text-white/60">Log in to your Atlas account</p>
        </div>

        <div className="atlas-card p-8">
          <AuthForm mode="login" />
        </div>
      </div>
    </div>
  )
}
