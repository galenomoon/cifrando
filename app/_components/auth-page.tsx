"use client";

import { useState, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FiMail, FiAtSign, FiLock, FiKey } from "react-icons/fi";
import { FaYoutube, FaSpotify, FaInstagram, FaStar } from "react-icons/fa";

type Tab = "register" | "login";

const registerSchema = z.object({
  email: z.string().email("Informe um e-mail válido (ex: usuario@dominio.com)"),
  artistName: z
    .string()
    .min(2, "Nome artístico deve ter no mínimo 2 caracteres"),
  username: z
    .string()
    .min(3, "Username deve ter no mínimo 3 caracteres")
    .max(30, "Username deve ter no máximo 30 caracteres")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username deve conter apenas letras, números e _",
    ),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
});

const loginSchema = z.object({
  email: z.string().email("Informe um e-mail válido (ex: usuario@dominio.com)"),
  password: z.string().min(1, "Informe sua senha"),
});

type RegisterData = z.infer<typeof registerSchema>;
type LoginData = z.infer<typeof loginSchema>;
type UsernameStatus = "idle" | "checking" | "available" | "taken";

function FieldInput({
  icon,
  error,
  children,
}: {
  icon: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div
        className={`flex items-center gap-3 rounded-full px-5 py-4 border transition-colors duration-200 focus-within:border-[#2DDBFE] ${
          error ? "border-[#e06c75]" : "border-[#E1E1E166]"
        }`}
      >
        <span
          style={{ color: "rgba(225, 225, 225, 0.4)" }}
          className="shrink-0"
        >
          {icon}
        </span>
        {children}
      </div>
      {error && (
        <p className="text-xs px-2" style={{ color: "#e06c75" }}>
          {error}
        </p>
      )}
    </div>
  );
}

function slugifyArtistName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
}

function RegisterFormSection() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const usernameTouched = useRef(false);
  const checkTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
  });

  const artistNameValue = watch("artistName");

  useEffect(() => {
    if (usernameTouched.current || !artistNameValue) return;
    const suggested = slugifyArtistName(artistNameValue);
    setValue("username", suggested, { shouldValidate: false });
    scheduleUsernameCheck(suggested);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [artistNameValue]);

  function scheduleUsernameCheck(username: string) {
    if (checkTimeoutRef.current) clearTimeout(checkTimeoutRef.current);
    if (!username || username.length < 3) {
      setUsernameStatus("idle");
      return;
    }
    setUsernameStatus("checking");
    checkTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/auth/check-username?username=${encodeURIComponent(username)}`,
        );
        const data = await res.json();
        setUsernameStatus(data.available ? "available" : "taken");
      } catch {
        setUsernameStatus("idle");
      }
    }, 500);
  }

  const usernameField = register("username");

  async function onSubmit(data: RegisterData) {
    if (usernameStatus === "taken") {
      setFormError("Username já está em uso");
      return;
    }
    setFormError(null);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const body = await response.json();
        setFormError(body.error ?? "Erro ao criar conta");
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      toast.error("Erro de conexão. Tente novamente.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div className="space-y-1.5">
        <label className="block text-sm font-bold text-white">Email</label>
        <FieldInput icon={<FiMail size={18} />} error={errors.email?.message}>
          <input
            {...register("email")}
            type="email"
            placeholder="Digite seu email aqui"
            autoComplete="email"
            className="flex-1 bg-transparent text-white placeholder-[#E1E1E166] text-sm focus:outline-none"
          />
        </FieldInput>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-bold text-white">
          Nome Artístico
        </label>
        <FieldInput
          icon={<FaStar size={18} />}
          error={errors.artistName?.message}
        >
          <input
            {...register("artistName")}
            type="text"
            placeholder="Digite seu nome artístico"
            className="flex-1 bg-transparent text-white placeholder-[#E1E1E166] text-sm focus:outline-none"
          />
        </FieldInput>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-bold text-white">Username</label>
        <FieldInput
          icon={<FiAtSign size={18} />}
          error={errors.username?.message}
        >
          <input
            {...usernameField}
            type="text"
            placeholder="Digite seu nome de usuário"
            autoComplete="username"
            className="flex-1 bg-transparent text-white placeholder-[#E1E1E166] text-sm focus:outline-none"
            onChange={(e) => {
              const sanitized = e.target.value
                .toLowerCase()
                .replace(/[^a-z0-9_]/g, "");
              e.target.value = sanitized;
              usernameField.onChange(e);
              usernameTouched.current = true;
              scheduleUsernameCheck(sanitized);
            }}
          />
        </FieldInput>
        {!errors.username && usernameStatus === "available" && (
          <p className="text-xs px-2" style={{ color: "#4ade80" }}>
            ✓ Username disponível
          </p>
        )}
        {!errors.username && usernameStatus === "taken" && (
          <p className="text-xs px-2" style={{ color: "#e06c75" }}>
            Username já está em uso
          </p>
        )}
        {usernameStatus === "checking" && (
          <p
            className="text-xs px-2"
            style={{ color: "rgba(225,225,225,0.4)" }}
          >
            Verificando...
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-bold text-white">Senha</label>
        <FieldInput
          icon={<FiLock size={18} />}
          error={errors.password?.message}
        >
          <input
            {...register("password")}
            type="password"
            placeholder="Mínimo 6 caracteres"
            autoComplete="new-password"
            className="flex-1 bg-transparent text-white placeholder-[#E1E1E166] text-sm focus:outline-none"
          />
        </FieldInput>
      </div>

      {formError && (
        <p
          className="text-xs px-2 py-2 rounded-xl border text-center"
          style={{
            color: "#e06c75",
            borderColor: "rgba(224,108,117,0.2)",
            backgroundColor: "rgba(224,108,117,0.05)",
          }}
        >
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-5 rounded-full text-base font-bold transition-all duration-150 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed touch-manipulation mt-2"
        style={{ backgroundColor: "#2DDBFE", color: "#1F1F1F" }}
      >
        {isSubmitting ? "Criando conta..." : "Criar Conta"}
      </button>
    </form>
  );
}

function LoginFormSection() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
  });

  async function onSubmit(data: LoginData) {
    setFormError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const body = await response.json();
        setFormError(body.error ?? "Erro ao fazer login");
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      toast.error("Erro de conexão. Tente novamente.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div className="space-y-1.5">
        <label className="block text-sm font-bold text-white">Email</label>
        <FieldInput icon={<FiMail size={18} />} error={errors.email?.message}>
          <input
            {...register("email")}
            type="email"
            placeholder="Digite seu email aqui"
            autoComplete="email"
            className="flex-1 bg-transparent text-white placeholder-[#E1E1E166] text-sm focus:outline-none"
          />
        </FieldInput>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-bold text-white">Senha</label>
        <FieldInput
          icon={<FiLock size={18} />}
          error={errors.password?.message}
        >
          <input
            {...register("password")}
            type="password"
            placeholder="Digite sua senha"
            autoComplete="current-password"
            className="flex-1 bg-transparent text-white placeholder-[#E1E1E166] text-sm focus:outline-none"
          />
        </FieldInput>
      </div>

      {formError && (
        <p
          className="text-xs px-2 py-2 rounded-xl border text-center"
          style={{
            color: "#e06c75",
            borderColor: "rgba(224,108,117,0.2)",
            backgroundColor: "rgba(224,108,117,0.05)",
          }}
        >
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-5 rounded-full text-base font-bold transition-all duration-150 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed touch-manipulation mt-2"
        style={{ backgroundColor: "#2DDBFE", color: "#1F1F1F" }}
      >
        {isSubmitting ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

const SOCIAL_LINKS = [
  {
    icon: <FaYoutube size={28} />,
    href: "https://www.youtube.com/@gvlenoofc",
    label: "YouTube",
  },
  {
    icon: <FaSpotify size={28} />,
    href: "https://open.spotify.com/artist/3mXZnWfNuGU6kjyU0NF62f?si=8UkX5X7WRNCQubsmybuL0g",
    label: "Spotify",
  },
  {
    icon: <FaInstagram size={28} />,
    href: "https://www.instagram.com/gvlenoofc/",
    label: "Instagram",
  },
];

export function AuthPage() {
  const [activeTab, setActiveTab] = useState<Tab>("register");

  function switchTab(tab: Tab) {
    flushSync(() => setActiveTab(tab));
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-start px-6 pt-14 pb-10"
      style={{ backgroundColor: "#1F1F1F" }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-8">
          <Image
            src="/logo.svg"
            alt="Cifrando"
            width={1235}
            height={311}
            className="w-full h-auto"
            priority
          />
        </div>

        <div className="flex gap-2 mb-8">
          <button
            type="button"
            onClick={() => switchTab("register")}
            className="flex-1 py-2 px-4 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 select-none"
            style={{
              backgroundColor: activeTab === "register" ? "#2DDBFE" : "#2A2A2A",
              color: activeTab === "register" ? "#1F1F1F" : "#585757",
            }}
          >
            <FaStar size={14} /> Criar Conta
          </button>
          <button
            type="button"
            onClick={() => switchTab("login")}
            className="flex-1 py-2 px-4 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 select-none"
            style={{
              backgroundColor: activeTab === "login" ? "#2DDBFE" : "#2A2A2A",
              color: activeTab === "login" ? "#1F1F1F" : "#585757",
            }}
          >
            <FiKey size={14} /> Entrar
          </button>
        </div>
        
        {activeTab === "register" ? (
          <RegisterFormSection />
        ) : (
          <LoginFormSection />
        )}

        <div className="mt-12 text-center space-y-5">
          <p
            className="text-xs leading-relaxed"
            style={{ color: "rgba(225, 225, 225, 0.4)" }}
          >
            O app é <strong style={{ color: "#E1E1E1" }}>100% gratuito</strong>.
            Se ele te ajudou e você quiser retribuir o carinho (por favor,
            queira! rs), me segue nas redes e{" "}
            <strong style={{ color: "#E1E1E1" }}>APOIE UM ARTISTA 🫀</strong>:
          </p>

          <div className="flex justify-center gap-3">
            {SOCIAL_LINKS.map(({ icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="w-16 h-16 rounded-3xl flex items-center justify-center transition-all duration-150 active:scale-95 touch-manipulation"
                style={{ backgroundColor: "#2A2A2A", color: "#585757" }}
              >
                {icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
