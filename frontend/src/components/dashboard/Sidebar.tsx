"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearSession, getUserInitials, type SessionUser } from "@/lib/session";
import { puede, rolLabel } from "@/lib/permisos";
import Image from "next/image";
import {
  LayoutDashboard,
  FileBadge,
  Truck,
  Building2,
  Users,
  UserCog,
  Boxes,
  Package,
  LogOut,
  X,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: React.ElementType;
  badge?: number;
  // Shown only when the user's role passes this check
  visible?: (rol?: string) => boolean;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const navGroups: NavGroup[] = [
  {
    title: "Visión general",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "Operaciones",
    items: [
      {
        href: "/dashboard/entregas",
        label: "Entregas",
        icon: Truck,
        visible: (rol) => puede(rol, "movimientos", "leer"),
      },
      {
        href: "/dashboard/inventario",
        label: "Inventario",
        icon: Package,
        visible: (rol) => puede(rol, "inventario", "leer"),
      },
      {
        href: "/dashboard/certificados",
        label: "Certificados",
        icon: FileBadge,
        visible: (rol) => puede(rol, "certificados", "leer"),
      },
    ],
  },
  {
    title: "Administración",
    items: [
      {
        href: "/dashboard/empresas",
        label: "Empresas",
        icon: Building2,
        visible: (rol) => puede(rol, "empresas", "editar"),
      },
      {
        href: "/dashboard/clientes",
        label: "Clientes",
        icon: Users,
        visible: (rol) => puede(rol, "clientes", "leer"),
      },
      {
        href: "/dashboard/catalogos",
        label: "Catálogos",
        icon: Boxes,
        visible: (rol) =>
          puede(rol, "catalogos", "gestionarProductos") ||
          puede(rol, "catalogos", "gestionarActividades") ||
          puede(rol, "vehiculos", "escribir"),
      },
      {
        href: "/dashboard/usuarios",
        label: "Usuarios",
        icon: UserCog,
        visible: (rol) => puede(rol, "usuarios", "gestionar"),
      },
    ],
  },
];

type SidebarProps = {
  mobile?: boolean;
  onClose?: () => void;
  user?: SessionUser;
};

export default function Sidebar({ mobile = false, onClose, user }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const userName = user?.nombre || user?.email || "Mi cuenta";

  const logout = () => {
    clearSession();
    router.push("/login");
  };

  return (
    <aside className="flex h-full w-[264px] flex-col border-r border-line bg-surf">
      <div className="flex flex-shrink-0 items-center gap-3 border-b border-line px-5 py-4">
        <Image src="/logo.jpg" alt="" width={40} height={40} className="h-10 w-10 rounded-[10px] bg-white object-cover" />
        <div className="min-w-0 flex-1">
          <p className="num text-[17px] font-extrabold leading-tight">Invergrasas</p>
          <p className="text-xs text-mute">Operaciones</p>
        </div>
        {mobile && (
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-mute hover:bg-surf2"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label="Navegación del panel">
        {navGroups.map((group) => {
          const items = group.items.filter((item) => !item.visible || item.visible(user?.rol));
          if (items.length === 0) return null;
          return (
            <div key={group.title} className="flex flex-col gap-0.5">
              <p className="mx-2.5 mb-1.5 mt-3 text-xs font-semibold text-mute">{group.title}</p>
              {items.map((item) => {
                const isActive =
                  pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors ${
                      isActive ? "bg-soft font-semibold text-ink" : "font-medium text-mute hover:bg-surf2 hover:text-ink"
                    }`}
                  >
                    <Icon size={20} strokeWidth={2} className={isActive ? "text-brand" : undefined} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="m-3 flex flex-shrink-0 items-center gap-3 rounded-[14px] border border-line p-3">
        <span className="grid h-[38px] w-[38px] flex-shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-brand-ink">
          {getUserInitials(user)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{userName}</p>
          <p className="truncate text-xs text-mute">{rolLabel(user?.rol)}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-xl border border-line text-mute hover:bg-dangerbg hover:text-danger"
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
}
