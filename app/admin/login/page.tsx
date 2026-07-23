import LoginForm from "./login-form";

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--off-white)] px-4">
      <div className="w-full max-w-sm rounded-2xl border border-[var(--line)] bg-[var(--cream)]/40 p-8 shadow-[var(--shadow)]">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-text)]">
          L2L Club
        </p>
        <h1 className="mb-6 text-2xl font-semibold text-[var(--dark-text)]">
          Admin login
        </h1>
        <LoginForm />
      </div>
    </main>
  );
}
