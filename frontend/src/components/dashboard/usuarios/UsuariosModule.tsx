"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import FormError from "@/components/ui/FormError";
import {
  connectionNodes,
  graphqlRequest,
  PAGE_SIZE,
  type Connection,
  type PageInfo,
} from "@/lib/graphql";
import { getSession } from "@/lib/session";
import { puede, rolLabel } from "@/lib/permisos";
import {
  DESACTIVAR_USUARIO_MUTATION,
  GET_USUARIOS_QUERY,
  REACTIVAR_USUARIO_MUTATION,
  RESTABLECER_PASSWORD_MUTATION,
  type Usuario,
} from "@/graphql/usuarios";
import UsuarioFormModal from "./UsuarioFormModal";

type Dialog =
  | { tipo: "form"; usuario?: Usuario }
  | { tipo: "estado"; usuario: Usuario }
  | { tipo: "password"; usuario: Usuario }
  | null;

const th = "px-4 py-3 text-left text-xs font-bold text-mute";
const actionClass = "text-xs font-semibold hover:underline disabled:opacity-50";

function EstadoBadge({ usuario }: { usuario: Usuario }) {
  return usuario.activo ? (
    <span className="rounded-full bg-soft px-2 py-0.5 text-[11px] font-semibold text-ok">
      Activo
    </span>
  ) : (
    <span className="rounded-full bg-dangerbg px-2 py-0.5 text-[11px] font-semibold text-warn">
      Desactivado
    </span>
  );
}

export default function UsuariosModule() {
  const router = useRouter();
  const [session] = useState(() =>
    typeof window === "undefined" ? null : getSession(),
  );
  const token = session?.token;
  const puedeGestionar = puede(session?.user.rol, "usuarios", "gestionar");
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [pageInfo, setPageInfo] = useState<PageInfo>({ endCursor: null, hasNextPage: false });
  const [totalCount, setTotalCount] = useState(0);
  const [incluirInactivos, setIncluirInactivos] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [dialogError, setDialogError] = useState("");
  const [dialogLoading, setDialogLoading] = useState(false);
  const [nuevaPassword, setNuevaPassword] = useState("");

  useEffect(() => {
    if (session && !puedeGestionar) router.replace("/dashboard");
  }, [session, puedeGestionar, router]);

  // Loads the first page, or appends the next one when `after` is given.
  const fetchUsuarios = useCallback(
    (after?: string) =>
      graphqlRequest<{ usuarios: Connection<Usuario> }>(
        GET_USUARIOS_QUERY,
        { first: PAGE_SIZE, after, incluirInactivos },
        token,
      )
        .then((data) => {
          const page = connectionNodes(data.usuarios);
          setUsuarios((prev) => (after ? [...prev, ...page] : page));
          setPageInfo(data.usuarios.pageInfo);
          setTotalCount(data.usuarios.totalCount);
          setError("");
        })
        .catch((err: unknown) =>
          setError(err instanceof Error ? err.message : "Error al cargar usuarios"),
        )
        .finally(() => {
          setIsLoading(false);
          setIsLoadingMore(false);
        }),
    [token, incluirInactivos],
  );

  useEffect(() => {
    if (puedeGestionar && token) void fetchUsuarios();
  }, [puedeGestionar, token, fetchUsuarios]);

  const reload = () => {
    setIsLoading(true);
    void fetchUsuarios();
  };

  const closeDialog = () => {
    setDialog(null);
    setDialogError("");
    setNuevaPassword("");
  };

  const runDialogAction = async (action: () => Promise<unknown>) => {
    setDialogLoading(true);
    setDialogError("");
    try {
      await action();
      closeDialog();
      reload();
    } catch (err) {
      setDialogError(err instanceof Error ? err.message : "No se pudo completar la acción.");
    } finally {
      setDialogLoading(false);
    }
  };

  if (!session) return null;

  if (!puedeGestionar) {
    return (
      <div className="rounded-lg border border-danger/40 bg-dangerbg p-8">
        <p className="text-sm font-semibold text-warn">
          No tienes permisos para acceder a este módulo. Solo el Super Administrador gestiona
          usuarios.
        </p>
      </div>
    );
  }

  const acciones = (usuario: Usuario) => {
    const esUnoMismo = usuario.id === session.user.id;
    return (
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={`${actionClass} text-brand`}
          onClick={() => setDialog({ tipo: "form", usuario })}
        >
          Editar
        </button>
        <button
          type="button"
          className={`${actionClass} text-info`}
          onClick={() => setDialog({ tipo: "password", usuario })}
        >
          Contraseña
        </button>
        <button
          type="button"
          className={`${actionClass} ${usuario.activo ? "text-danger" : "text-brand"}`}
          onClick={() => setDialog({ tipo: "estado", usuario })}
          disabled={esUnoMismo && usuario.activo}
          title={esUnoMismo && usuario.activo ? "No puedes desactivar tu propio usuario" : undefined}
        >
          {usuario.activo ? "Desactivar" : "Reactivar"}
        </button>
      </div>
    );
  };

  const empresasLabel = (usuario: Usuario) =>
    usuario.empresas.map((empresa) => empresa.razon_social).join(", ") || "—";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-medium text-mute">
            Administración
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-ink md:text-4xl">
            Usuarios
          </h1>
        </div>
        <div className="md:w-48">
          <Button className="w-auto px-6" onClick={() => setDialog({ tipo: "form" })}>+ Nuevo usuario</Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-mute">
          {totalCount} {incluirInactivos ? "usuarios en total" : "usuarios activos"}
        </p>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={incluirInactivos}
            onChange={(e) => {
              setIsLoading(true);
              setIncluirInactivos(e.target.checked);
            }}
            className="h-4 w-4 accent-brand"
          />
          Mostrar desactivados
        </label>
      </div>

      {error ? (
        <div className="rounded-lg border border-danger/40 bg-dangerbg p-4">
          <p className="text-sm font-semibold text-warn">{error}</p>
        </div>
      ) : isLoading ? (
        <p className="py-12 text-center text-sm font-medium text-mute">Cargando usuarios...</p>
      ) : usuarios.length === 0 ? (
        <p className="rounded-lg border border-line bg-surf py-12 text-center text-sm text-mute">
          No hay usuarios para mostrar.
        </p>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-lg border border-line bg-surf md:block">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-line bg-surf2">
                  <th className={th}>Usuario</th>
                  <th className={th}>Rol</th>
                  <th className={th}>Empresas</th>
                  <th className={th}>Estado</th>
                  <th className={th}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((usuario) => (
                  <tr key={usuario.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold text-ink">{usuario.nombre}</p>
                      <p className="text-xs text-mute">{usuario.email}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-mute">{rolLabel(usuario.rol)}</td>
                    <td className="max-w-[240px] px-4 py-3 text-sm text-mute">
                      {empresasLabel(usuario)}
                    </td>
                    <td className="px-4 py-3">
                      <EstadoBadge usuario={usuario} />
                    </td>
                    <td className="px-4 py-3">{acciones(usuario)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {usuarios.map((usuario) => (
              <article
                key={usuario.id}
                className="space-y-2 rounded-lg border border-line bg-surf p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{usuario.nombre}</p>
                    <p className="truncate text-xs text-mute">{usuario.email}</p>
                  </div>
                  <EstadoBadge usuario={usuario} />
                </div>
                <p className="text-xs text-mute">
                  {rolLabel(usuario.rol)} · {empresasLabel(usuario)}
                </p>
                {acciones(usuario)}
              </article>
            ))}
          </div>

          {pageInfo.hasNextPage && (
            <div className="flex justify-center">
              <Button
                variant="secondary"
                className="w-auto px-8"
                isLoading={isLoadingMore}
                onClick={() => {
                  setIsLoadingMore(true);
                  void fetchUsuarios(pageInfo.endCursor ?? undefined);
                }}
              >
                Cargar más ({usuarios.length} de {totalCount})
              </Button>
            </div>
          )}
        </>
      )}

      {dialog?.tipo === "form" && (
        <UsuarioFormModal
          key={dialog.usuario?.id ?? "nuevo"}
          usuario={dialog.usuario}
          token={token}
          onClose={closeDialog}
          onSuccess={() => {
            closeDialog();
            reload();
          }}
        />
      )}

      {(dialog?.tipo === "estado" || dialog?.tipo === "password") && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40" onClick={closeDialog} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm space-y-4 rounded-lg border border-line bg-surf p-6 shadow-lg">
              {dialog.tipo === "estado" ? (
                <>
                  <h2 className="text-lg font-bold text-ink">
                    {dialog.usuario.activo ? "Desactivar usuario" : "Reactivar usuario"}
                  </h2>
                  <p className="text-sm text-mute">
                    {dialog.usuario.activo
                      ? `${dialog.usuario.nombre} no podrá iniciar sesión. Sus registros se conservan.`
                      : `${dialog.usuario.nombre} podrá volver a iniciar sesión.`}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-lg font-bold text-ink">Restablecer contraseña</h2>
                  <p className="text-sm text-mute">
                    {dialog.usuario.nombre} deberá cambiarla al ingresar.
                  </p>
                  <Input
                    id="nueva-password"
                    type="text"
                    autoComplete="off"
                    label="Contraseña temporal"
                    placeholder="Mínimo 6 caracteres"
                    value={nuevaPassword}
                    onChange={(e) => setNuevaPassword(e.target.value)}
                  />
                </>
              )}
              <FormError message={dialogError} />
              <div className="flex gap-3">
                <Button variant="secondary" onClick={closeDialog} disabled={dialogLoading}>
                  Cancelar
                </Button>
                <Button
                  isLoading={dialogLoading}
                  disabled={dialog.tipo === "password" && nuevaPassword.length < 6}
                  onClick={() => {
                    const { usuario } = dialog;
                    void runDialogAction(() =>
                      dialog.tipo === "password"
                        ? graphqlRequest(
                            RESTABLECER_PASSWORD_MUTATION,
                            { id: usuario.id, password: nuevaPassword },
                            token,
                          )
                        : graphqlRequest(
                            usuario.activo
                              ? DESACTIVAR_USUARIO_MUTATION
                              : REACTIVAR_USUARIO_MUTATION,
                            { id: usuario.id },
                            token,
                          ),
                    );
                  }}
                >
                  Confirmar
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
