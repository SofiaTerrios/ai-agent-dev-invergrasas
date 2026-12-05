"use client";

import { useState } from "react";
import Link from "next/link";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) {
      setMessage("Ingresa un email para continuar.");
      return;
    }
    setMessage(
      "La recuperacion de contraseña aun no esta disponible en backend. Contacta al administrador.",
    );
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div>
        <h1 className="text-3xl font-extrabold">
          Recuperar contraseña
        </h1>
        <p className="mt-1 text-sm text-mute">
          Te avisaremos cuando esta funcionalidad este activa.
        </p>
      </div>

      <Input
        id="forgot-email"
        name="forgot-email"
        type="email"
        autoComplete="email"
        label="Correo electrónico"
        placeholder="usuario@empresa.com"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setMessage("");
        }}
      />

      {message ? (
        <p role="status" aria-live="polite" className="text-sm text-ink">
          {message}
        </p>
      ) : null}

      <Button type="submit" variant="secondary">
        Solicitar recuperacion
      </Button>

      <p className="text-sm">
        <Link
          href="/login"
          className="font-medium text-gold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-goldf"
        >
          Volver a iniciar sesión
        </Link>
      </p>
    </form>
  );
}
