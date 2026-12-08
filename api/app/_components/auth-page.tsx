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
import { FaStar } from "react-icons/fa";
import { ApoiarArtista } from "@/components/apoiar-artista";
import { FormInput } from "@/components/form-input";
import { FormButton } from "@/components/form-button";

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
        <FormInput
          {...register("email")}
          icon={<FiMail size={18} />}
          error={!!errors.email}
          type="email"
          placeholder="Digite seu email aqui"
          autoComplete="email"
        />
        {errors.email && (
          <p className="text-xs px-2" style={{ color: "#e06c75" }}>
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-bold text-white">
          Nome Artístico
        </label>
        <FormInput
          {...register("artistName")}
          icon={<FaStar size={18} />}
          error={!!errors.artistName}
          type="text"
          placeholder="Digite seu nome artístico"
        />
        {errors.artistName && (
          <p className="text-xs px-2" style={{ color: "#e06c75" }}>
            {errors.artistName.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-bold text-white">Username</label>
        <FormInput
          {...usernameField}
          icon={<FiAtSign size={18} />}
          error={!!errors.username}
          type="text"
          placeholder="Digite seu nome de usuário"
          autoComplete="username"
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
        {errors.username && (
          <p className="text-xs px-2" style={{ color: "#e06c75" }}>
            {errors.username.message}
          </p>
        )}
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
        <FormInput
          {...register("password")}
          icon={<FiLock size={18} />}
          error={!!errors.password}
          type="password"
          placeholder="Mínimo 6 caracteres"
          autoComplete="new-password"
        />
        {errors.password && (
          <p className="text-xs px-2" style={{ color: "#e06c75" }}>
            {errors.password.message}
          </p>
        )}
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

      <FormButton type="submit" disabled={isSubmitting} className="mt-2">
        {isSubmitting ? "Criando conta..." : "Criar Conta"}
      </FormButton>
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
        <FormInput
          {...register("email")}
          icon={<FiMail size={18} />}
          error={!!errors.email}
          type="email"
          placeholder="Digite seu email aqui"
          autoComplete="email"
        />
        {errors.email && (
          <p className="text-xs px-2" style={{ color: "#e06c75" }}>
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-bold text-white">Senha</label>
        <FormInput
          {...register("password")}
          icon={<FiLock size={18} />}
          error={!!errors.password}
          type="password"
          placeholder="Digite sua senha"
          autoComplete="current-password"
        />
        {errors.password && (
          <p className="text-xs px-2" style={{ color: "#e06c75" }}>
            {errors.password.message}
          </p>
        )}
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

      <FormButton type="submit" disabled={isSubmitting} className="mt-2">
        {isSubmitting ? "Entrando..." : "Entrar"}
      </FormButton>
    </form>
  );
}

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

        <div className="mt-12">
          <ApoiarArtista />
        </div>
      </div>
    </div>
  );
}
