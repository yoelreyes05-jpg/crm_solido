
"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { API_URL as API } from "@/config";
import AsistenteIA from "@/components/AsistenteIA";
import { PERMISOS_DEFAULT, mergePermisos, type PermisosConfig } from "@/lib/permisos";

// Mapeo de claves del sidebar → clave en el sistema de permisos (cuando difieren)
const KEY_MAP: Record<string, string> = {
  "historial-vehiculo": "historial",
};

// Items con acceso fijo por rol — no configurables desde /permisos
const ACCESO_FIJO: Record<string, string[]> = {
  "pantalla":  ["gerente", "cafeteria"],
};

function puedeVer(key: string, rol: string, cfg: PermisosConfig): boolean {
  if (rol === "gerente") return true;
  if (key in ACCESO_FIJO) return ACCESO_FIJO[key].includes(rol);
  const permKey = KEY_MAP[key] ?? key;
  return (cfg[rol] ?? {})[permKey]?.ver === true;
}

// ── Estructura de módulos colapsables ────────────────────────────────────────
interface MenuItem { href: string; icon: string; label: string; key: string; iconBg: string; iconShadow: string; }
interface Modulo   { id: string; label: string; icon: string; color: string; items: MenuItem[]; }

const MODULOS: Modulo[] = [
  {
    id: "inicio", label: "Inicio", icon: "🏠", color: "#3b82f6",
    items: [
      { href: "/dashboard", icon: "📊", label: "Dashboard", key: "dashboard", iconBg: "linear-gradient(145deg,#1d4ed8,#3b82f6)", iconShadow: "0 4px 12px rgba(59,130,246,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
    ],
  },
  {
    id: "clientes_usuarios", label: "Gestión de Clientes", icon: "👥", color: "#10b981",
    items: [
      { href: "/clientes",  icon: "👤", label: "Clientes",  key: "clientes",  iconBg: "linear-gradient(145deg,#065f46,#10b981)", iconShadow: "0 4px 12px rgba(16,185,129,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/citas",     icon: "📅", label: "Citas",     key: "citas",     iconBg: "linear-gradient(145deg,#3730a3,#6366f1)", iconShadow: "0 4px 12px rgba(99,102,241,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/fidelizacion", icon: "🎁", label: "Fidelización", key: "fidelizacion", iconBg: "linear-gradient(145deg,#4c1d95,#a855f7)", iconShadow: "0 4px 12px rgba(168,85,247,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/planes",    icon: "💎", label: "Planes / Membresías", key: "planes", iconBg: "linear-gradient(145deg,#3730a3,#6366f1)", iconShadow: "0 4px 12px rgba(99,102,241,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/usuarios",  icon: "👥", label: "Usuarios",  key: "usuarios",  iconBg: "linear-gradient(145deg,#1f2937,#6b7280)", iconShadow: "0 4px 12px rgba(107,114,128,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
    ],
  },
  {
    id: "taller", label: "Operaciones de Taller", icon: "🔧", color: "#f59e0b",
    items: [
      { href: "/taller",             icon: "👨‍🔧", label: "Mi Taller",           key: "taller",             iconBg: "linear-gradient(145deg,#78350f,#f59e0b)", iconShadow: "0 4px 12px rgba(245,158,11,0.7),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/carwash",            icon: "🚿", label: "Car Wash",            key: "carwash",            iconBg: "linear-gradient(145deg,#0c4a6e,#0ea5e9)", iconShadow: "0 4px 12px rgba(14,165,233,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/carwash/tecnico",    icon: "🧼", label: "Mis Lavados",         key: "mis_lavados",        iconBg: "linear-gradient(145deg,#155e75,#22d3ee)", iconShadow: "0 4px 12px rgba(34,211,238,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/aprobacion",         icon: "✅", label: "Aprobaciones",        key: "aprobacion",         iconBg: "linear-gradient(145deg,#065f46,#10b981)", iconShadow: "0 4px 12px rgba(16,185,129,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/vehiculos",          icon: "🚗", label: "Vehículos",           key: "vehiculos",          iconBg: "linear-gradient(145deg,#312e81,#6366f1)", iconShadow: "0 4px 12px rgba(99,102,241,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/ordenes",            icon: "🔧", label: "Órdenes de Trabajo",  key: "ordenes",            iconBg: "linear-gradient(145deg,#92400e,#f59e0b)", iconShadow: "0 4px 12px rgba(245,158,11,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/mantenimiento",      icon: "🛠️", label: "Mantenimiento",       key: "mantenimiento",      iconBg: "linear-gradient(145deg,#0c4a6e,#0284c7)", iconShadow: "0 4px 12px rgba(2,132,199,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/historial-vehiculo", icon: "📚", label: "Historial Vehículos", key: "historial-vehiculo", iconBg: "linear-gradient(145deg,#1e1b4b,#4f46e5)", iconShadow: "0 4px 12px rgba(79,70,229,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
    ],
  },
  {
    id: "ventas_facturacion", label: "Ventas y Facturación", icon: "💰", color: "#22c55e",
    items: [
      { href: "/ventas",      icon: "💰", label: "Ventas",      key: "ventas",      iconBg: "linear-gradient(145deg,#14532d,#22c55e)", iconShadow: "0 4px 12px rgba(34,197,94,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/facturacion", icon: "🧾", label: "Facturación", key: "facturacion", iconBg: "linear-gradient(145deg,#1e3a5f,#0ea5e9)", iconShadow: "0 4px 12px rgba(14,165,233,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
    ],
  },
  {
    id: "inventario_compras", label: "Inventario y Compras", icon: "📦", color: "#06b6d4",
    items: [
      { href: "/inventario", icon: "📦", label: "Inventario", key: "inventario", iconBg: "linear-gradient(145deg,#0e7490,#06b6d4)", iconShadow: "0 4px 12px rgba(6,182,212,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/tarifario",  icon: "🔧", label: "Tarifario M.O.", key: "tarifario", iconBg: "linear-gradient(145deg,#134e4a,#0f766e)", iconShadow: "0 4px 12px rgba(15,118,110,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/suplidores", icon: "🚚", label: "Suplidores", key: "suplidores", iconBg: "linear-gradient(145deg,#7c2d12,#ea580c)", iconShadow: "0 4px 12px rgba(234,88,12,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
    ],
  },
  {
    id: "contabilidad", label: "Contabilidad y Caja", icon: "🧮", color: "#14b8a6",
    items: [
      { href: "/contabilidad", icon: "🧮", label: "Contabilidad", key: "contabilidad", iconBg: "linear-gradient(145deg,#134e4a,#14b8a6)", iconShadow: "0 4px 12px rgba(20,184,166,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/inteligencia", icon: "🔮", label: "Inteligencia",  key: "inteligencia", iconBg: "linear-gradient(145deg,#4c1d95,#7c3aed)", iconShadow: "0 4px 12px rgba(124,58,237,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
    ],
  },
  {
    id: "asa", label: "Flota ASA", icon: "🚚", color: "#0f766e",
    items: [
      { href: "/asa",               icon: "🚚", label: "Tablero de flota", key: "asa", iconBg: "linear-gradient(145deg,#134e4a,#0f766e)", iconShadow: "0 4px 12px rgba(15,118,110,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/asa/vehiculos",     icon: "🚗", label: "Vehículos",        key: "asa", iconBg: "linear-gradient(145deg,#0c4a6e,#0ea5e9)", iconShadow: "0 4px 12px rgba(14,165,233,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/asa/fallas",        icon: "🔧", label: "Fallas",           key: "asa", iconBg: "linear-gradient(145deg,#7f1d1d,#dc2626)", iconShadow: "0 4px 12px rgba(220,38,38,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/asa/gastos",        icon: "💰", label: "Gastos de flota",  key: "asa", iconBg: "linear-gradient(145deg,#14532d,#22c55e)", iconShadow: "0 4px 12px rgba(34,197,94,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/asa/reportes",      icon: "📊", label: "Reportes",         key: "asa", iconBg: "linear-gradient(145deg,#3730a3,#6366f1)", iconShadow: "0 4px 12px rgba(99,102,241,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/asa/configuracion", icon: "⚙️", label: "Config. ASA",      key: "asa", iconBg: "linear-gradient(145deg,#111827,#374151)", iconShadow: "0 4px 12px rgba(55,65,81,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
    ],
  },
  {
    id: "cafeteria_tv", label: "Cafetería", icon: "☕", color: "#b45309",
    items: [
      { href: "/cafeteria", icon: "☕", label: "Cafetería POS", key: "cafeteria", iconBg: "linear-gradient(145deg,#431407,#b45309)", iconShadow: "0 4px 12px rgba(180,83,9,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/pantalla",  icon: "📺", label: "Pantalla TV",  key: "pantalla",  iconBg: "linear-gradient(145deg,#0c4a6e,#0284c7)", iconShadow: "0 4px 12px rgba(2,132,199,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
    ],
  },
  {
    id: "aloha", label: "Aloha Perfumes", icon: "🌺", color: "#ec4899",
    items: [
      { href: "/aloha", icon: "🌺", label: "Aloha POS", key: "aloha", iconBg: "linear-gradient(145deg,#9d174d,#ec4899)", iconShadow: "0 4px 12px rgba(236,72,153,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
    ],
  },
  {
    id: "capacitaciones", label: "Capacitaciones", icon: "🎓", color: "#7c3aed",
    items: [
      { href: "/capacitaciones",             icon: "🎓", label: "Capacitaciones", key: "capacitaciones", iconBg: "linear-gradient(145deg,#4c1d95,#7c3aed)", iconShadow: "0 4px 12px rgba(124,58,237,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/capacitaciones/facturacion", icon: "🧾", label: "Facturación",    key: "capacitaciones", iconBg: "linear-gradient(145deg,#1e1b4b,#4338ca)", iconShadow: "0 4px 12px rgba(67,56,202,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
    ],
  },
  {
    id: "seguridad", label: "Seguridad", icon: "🛡️", color: "#dc2626",
    items: [
      { href: "/seguridad",        icon: "🛡️", label: "Cámaras y Alarma", key: "seguridad", iconBg: "linear-gradient(145deg,#7f1d1d,#dc2626)", iconShadow: "0 4px 12px rgba(220,38,38,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      // Lleva a la misma página, pestaña de altavoz. Se le da entrada propia
      // porque para recepción es la función que más usa del módulo.
      { href: "/seguridad?tab=altavoz", icon: "📢", label: "Altavoz", key: "altavoz", iconBg: "linear-gradient(145deg,#78350f,#f59e0b)", iconShadow: "0 4px 12px rgba(245,158,11,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/altavoz/receptor", icon: "🔊", label: "Receptor (PC bocinas)", key: "altavoz", iconBg: "linear-gradient(145deg,#134e4a,#0f766e)", iconShadow: "0 4px 12px rgba(15,118,110,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
    ],
  },
  {
    id: "config", label: "Configuración", icon: "⚙️", color: "#6b7280",
    items: [
      { href: "/configuracion", icon: "⚙️", label: "Configuración", key: "configuracion", iconBg: "linear-gradient(145deg,#111827,#374151)", iconShadow: "0 4px 12px rgba(55,65,81,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/permisos",      icon: "🔐", label: "Permisos",       key: "permisos",      iconBg: "linear-gradient(145deg,#3b0764,#7c3aed)", iconShadow: "0 4px 12px rgba(124,58,237,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
      { href: "/auditoria",     icon: "🕵️", label: "Auditoría",      key: "auditoria",     iconBg: "linear-gradient(145deg,#7f1d1d,#dc2626)", iconShadow: "0 4px 12px rgba(220,38,38,0.55),inset 0 1px 0 rgba(255,255,255,0.25)" },
    ],
  },
];

// Para la topbar (buscar icono del módulo activo)
const MENU_FLAT = MODULOS.flatMap(m => m.items);

// Rutas que NO usan el sidebar
//
// `/aloha/login` está aquí porque es la puerta propia de la tienda: si no
// figura como pública, este layout no encuentra sesión y manda al visitante
// a /login — que es justo lo que la separación quería evitar.
// `/altavoz/receptor` va aquí por la misma razón que `/pantalla`: es una
// pantalla que se deja encendida todo el día en una computadora del taller.
// Si exigiera sesión, alguien dejaría abierta la del gerente de forma
// permanente en una PC compartida — peor que el riesgo que se quiere evitar.
// Lo único que expone es el texto de los llamados ("Ramón a recepción"), y
// solo puede leer la cola y marcar lo que ya sonó.
// `/asa/chequeo` va aqui porque la llena el conductor desde su celular en el
// patio. Darle cuenta del CRM a cada chofer para que reporte una goma baja
// seria abrirle facturacion y clientes; el parte que envia solo puede
// escribir su propio chequeo del dia.
const RUTAS_PUBLICAS = ["/login", "/aloha/login", "/cliente", "/estado", "/pantalla", "/menu", "/altavoz/receptor", "/asa/chequeo", "/"];

/** ¿Estamos dentro del territorio de Aloha Perfume Store? */
function esZonaAloha(pathname: string) {
  return pathname === "/aloha" || pathname.startsWith("/aloha/");
}

/** ¿Es la pantalla de chequeo que el conductor instala en su celular? */
function esZonaChequeoASA(pathname: string) {
  return pathname === "/asa/chequeo" || pathname.startsWith("/asa/chequeo/");
}

/** A qué login mandar a alguien sin sesión, según dónde estaba parado. */
function loginQueCorresponde(pathname: string) {
  return esZonaAloha(pathname) ? "/aloha/login" : "/login";
}

// ─────────────────────────────────────────────────────────────────────────────
// Encabezado PWA — va en TODAS las pantallas
//
// Antes solo lo tenían las rutas públicas. En el CRM con sesión (Car Wash,
// Dashboard, Órdenes…) la página salía sin <head>: sin manifiesto, sin ícono
// y sin registrar el service worker. Chrome no encontraba nada que instalar y
// decía "This app cannot be installed", ofreciendo solo un acceso directo.
//
// Cada zona instala su propia app (manifiesto con `id` distinto):
//   /cliente*        → app del cliente   (manifest.json)
//   /asa/chequeo*    → chequeo de flota  (manifest-asa.json)
//   todo lo demás    → SAS CRM, para el personal (manifest-crm.json)
// ─────────────────────────────────────────────────────────────────────────────
function marcaDe(pathname: string) {
  const aloha = esZonaAloha(pathname);
  const asa = esZonaChequeoASA(pathname);
  const cliente = pathname === "/cliente" || pathname.startsWith("/cliente/");
  return {
    titulo:     asa ? "Chequeo de Flota ASA" : aloha ? "Aloha Perfume Store" : cliente ? "Sólido Auto Servicio" : "SAS CRM — Sólido Auto Servicio",
    colorTema:  asa ? "#0b1220" : aloha ? "#fdf2f8" : "#080c14",
    icono:      asa ? "/icon-asa-180.png" : aloha ? "/logo-aloha.png" : "/apple-touch-icon.png",
    manifiesto: asa ? "/manifest-asa.json" : cliente ? "/manifest.json" : "/manifest-crm.json",
    tituloApp:  asa ? "Chequeo ASA" : aloha ? "Aloha" : cliente ? "Sólido Auto" : "SAS CRM",
  };
}

function HeadPWA({ pathname }: { pathname: string }) {
  const m = marcaDe(pathname);
  return (
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      <meta name="mobile-web-app-capable" content="yes" />
      {/* La que iOS mira de verdad para abrir a pantalla completa. */}
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      <meta name="apple-mobile-web-app-title" content={m.tituloApp} />
      <link rel="manifest" href={m.manifiesto} />
      <meta name="theme-color" content={m.colorTema} />
      <link rel="apple-touch-icon" href={m.icono} />
      <link rel="icon" href="/favicon.ico" sizes="any" />
      <title>{m.titulo}</title>
      {/* El evento de instalación se dispara una sola vez y muy temprano. Este
          script corre en el <head>, lo guarda y avisa a quien lo necesite. */}
      <script dangerouslySetInnerHTML={{ __html: `
        (function () {
          window.__asaInstalador = window.__asaInstalador || null;
          window.addEventListener('beforeinstallprompt', function (e) {
            e.preventDefault();
            window.__asaInstalador = e;
            window.dispatchEvent(new Event('asa-instalable'));
          });
          window.addEventListener('appinstalled', function () {
            window.__asaInstalador = null;
            window.dispatchEvent(new Event('asa-instalada'));
          });
        })();
      ` }} />
    </head>
  );
}

/**
 * Registra el service worker (notificaciones push, caché e instalación).
 * Antes era un <script> dentro del <body>: cuando React pinta la página en el
 * navegador esos scripts no se ejecutan, y además esperaba el evento `load`,
 * que muchas veces ya había pasado. En el CRM no se registraba nunca.
 */
function RegistrarSW() {
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(err => console.warn("SW no registrado:", err));
  }, []);
  return null;
}

export default function RootLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [usuario, setUsuario] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [listo, setListo] = useState(false);

  // Estado colapsado por módulo — persistido en localStorage
  const [modulosAbiertos,  setModulosAbiertos]  = useState<Record<string, boolean>>({});
  const [permisosConfig,   setPermisosConfig]   = useState<PermisosConfig | null>(null);

  const esPublica = RUTAS_PUBLICAS.some(r => pathname === r || pathname.startsWith(r + "/") || pathname.startsWith(r + "?"));

  useEffect(() => {
    if (esPublica) { setListo(true); return; }
    const u = localStorage.getItem("usuario");
    if (!u) { router.push(loginQueCorresponde(pathname)); return; }
    setUsuario(JSON.parse(u));
    setListo(true);
    // Cargar estado de módulos desde localStorage
    try {
      const saved = localStorage.getItem("modulos_sidebar");
      if (saved) setModulosAbiertos(JSON.parse(saved));
      else {
        // Por defecto: abrir el módulo que contiene la ruta activa
        const defaultOpen: Record<string, boolean> = {};
        MODULOS.forEach(m => {
          defaultOpen[m.id] = m.items.some(i => pathname.startsWith(i.href));
        });
        setModulosAbiertos(defaultOpen);
      }
    } catch {}
  }, [pathname]);

  // Cargar permisos guardados del backend (solo para roles no-gerente)
  useEffect(() => {
    if (!usuario) return;
    const rol = (usuario.rol || "").toLowerCase();
    if (rol === "gerente") return; // gerente siempre ve todo
    fetch(`${API}/permisos`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        // Combinar lo guardado SOBRE los defaults para que módulos/roles nuevos
        // (ej. carwash, lavador) siempre tengan su permiso por defecto.
        setPermisosConfig(mergePermisos(data as Partial<PermisosConfig>));
      })
      .catch(() => {});
  }, [usuario]);

  const toggleModulo = (id: string) => {
    setModulosAbiertos(prev => {
      const next = { ...prev, [id]: !prev[id] };
      try { localStorage.setItem("modulos_sidebar", JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const logout = () => {
    // Cada quien sale por su propia puerta. Al personal de la tienda, caer en
    // el login azul del taller le parece un error del sistema.
    const salida = String(usuario?.rol || "").toLowerCase() === "aloha"
      ? "/aloha/login"
      : "/login";
    localStorage.removeItem("usuario");
    document.cookie = "usuario=;path=/;max-age=0";
    router.push(salida);
  };

  // Las rutas publicas se resuelven ANTES del guard de `listo`.
  //
  // `listo` solo se pone en true dentro de un useEffect, que no corre en el
  // servidor. Con el guard delante, el HTML que salia de Next para /asa/chequeo
  // era un <html><body/> vacio: sin <title>, sin theme-color y sin el <link
  // rel="manifest">. Chrome decide si la pagina es instalable con lo que llega
  // en ese HTML, mucho antes de que React hidrate, asi que nunca disparaba
  // `beforeinstallprompt` y la opcion de instalar no aparecia nunca.
  //
  // Aqui no hay nada que esperar: `esPublica` sale del pathname, que existe en
  // el servidor, y estas rutas no miran la sesion.
// Para rutas públicas (login y cliente) agrega los meta tags PWA:
if (esPublica) {
  return (
    <html lang="es">
      <HeadPWA pathname={pathname} />
      <body style={{ margin: 0, fontFamily: "Arial, sans-serif" }}>
        {children}
        <RegistrarSW />
      </body>
    </html>
  );
}

  if (!listo) return (
    <html lang="es">
      <HeadPWA pathname={pathname} />
      <body style={{ margin: 0, background: "#f5f7fb" }} />
    </html>
  );

  // SIN SIDEBAR: login y cliente

  if (!usuario) return (
    <html lang="es">
      <HeadPWA pathname={pathname} />
      <body style={{ margin: 0, background: "#f5f7fb" }} />
    </html>
  );

  const iniciales = usuario.nombre
    ? usuario.nombre.split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase()
    : "U";

  // Filtrar módulos con permisos dinámicos (backend) o fallback a defaults
  const cfg = permisosConfig ?? PERMISOS_DEFAULT;
  const modulosFiltrados = MODULOS
    .map(m => ({ ...m, items: m.items.filter(i => puedeVer(i.key, usuario.rol, cfg)) }))
    .filter(m => m.items.length > 0);

  // Ítem activo actual (para topbar)
  const itemActivo = MENU_FLAT.find(m => pathname === m.href || pathname.startsWith(m.href + "/"));

  return (
    <html lang="es">
      <HeadPWA pathname={pathname} />
      <body style={{ margin: 0, fontFamily: "Arial, sans-serif", display: "flex", minHeight: "100vh", background: "#f5f7fb", fontSize: 15 }}>
        <RegistrarSW />

        {/* ── SIDEBAR ─────────────────────────────────────────────────────────── */}
        <aside style={{
          width: sidebarOpen ? 256 : 68,
          background: "#111827",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          transition: "width 0.25s ease",
          position: "fixed",
          top: 0, left: 0, bottom: 0,
          zIndex: 100,
          overflowX: "hidden",
        }}>

          {/* LOGO */}
          <div style={{
            padding: "14px 12px", borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex", alignItems: "center", gap: 10,
            background: "linear-gradient(180deg,rgba(59,130,246,0.08) 0%,transparent 100%)",
            flexShrink: 0,
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 11, flexShrink: 0, overflow: "hidden",
              boxShadow: "0 4px 14px rgba(59,130,246,0.4),inset 0 1px 0 rgba(255,255,255,0.2)",
              border: "1.5px solid rgba(59,130,246,0.3)"
            }}>
              <img src="/logo.png" alt="Logo Sólido" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            </div>
            {sidebarOpen && (
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 900, fontSize: 13, lineHeight: 1.2, color: "#fff", letterSpacing: 0.5 }}>SÓLIDO AUTO</div>
                <div style={{ fontWeight: 600, fontSize: 10, letterSpacing: 1.5, marginTop: 2, background: "linear-gradient(90deg,#3b82f6,#60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  SERVICIO & CAFÉ
                </div>
              </div>
            )}
            <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
              marginLeft: "auto", background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#9ca3af", cursor: "pointer", fontSize: 13,
              flexShrink: 0, padding: "5px 7px", borderRadius: 8,
              transition: "background 0.15s"
            }}>
              {sidebarOpen ? "◀" : "▶"}
            </button>
          </div>

          {/* MÓDULOS COLAPSABLES */}
          <nav style={{ flex: 1, padding: "8px 6px", overflowY: "auto", overflowX: "hidden" }}>
            {modulosFiltrados.map(modulo => {
              const estaAbierto = modulosAbiertos[modulo.id] !== false; // por defecto abierto
              const tieneActivo = modulo.items.some(i => pathname === i.href || pathname.startsWith(i.href + "/"));

              return (
                <div key={modulo.id} style={{ marginBottom: 4 }}>

                  {/* Cabecera del módulo (solo visible con sidebar abierto) */}
                  {sidebarOpen ? (
                    <button
                      onClick={() => toggleModulo(modulo.id)}
                      style={{
                        width: "100%", display: "flex", alignItems: "center", gap: 8,
                        padding: "6px 8px", background: tieneActivo ? "rgba(255,255,255,0.04)" : "transparent",
                        border: "none", borderRadius: 9, cursor: "pointer",
                        color: tieneActivo ? "#e2e8f0" : "#6b7280",
                        fontSize: 11, fontWeight: 700, letterSpacing: 0.6,
                        textTransform: "uppercase", textAlign: "left",
                        transition: "all 0.15s",
                      }}
                    >
                      <span style={{ fontSize: 13 }}>{modulo.icon}</span>
                      <span style={{ flex: 1 }}>{modulo.label}</span>
                      <span style={{
                        fontSize: 10, transition: "transform 0.2s",
                        transform: estaAbierto ? "rotate(90deg)" : "rotate(0deg)",
                      }}>▶</span>
                    </button>
                  ) : (
                    // Sidebar cerrado: solo mostrar separador visual sutil
                    <div style={{ height: 1, background: "rgba(255,255,255,0.05)", margin: "4px 8px" }} />
                  )}

                  {/* Items del módulo */}
                  {(sidebarOpen ? estaAbierto : true) && (
                    <div style={{ paddingLeft: sidebarOpen ? 4 : 0 }}>
                      {modulo.items.map(item => {
                        const activo = pathname === item.href || pathname.startsWith(item.href + "/");
                        return (
                          <Link key={item.href} href={item.href} style={{
                            display: "flex", alignItems: "center",
                            gap: sidebarOpen ? 10 : 0,
                            padding: sidebarOpen ? "7px 8px" : "8px 0",
                            justifyContent: sidebarOpen ? "flex-start" : "center",
                            borderRadius: 10, marginBottom: 2,
                            background: activo ? "rgba(59,130,246,0.12)" : "transparent",
                            color: activo ? "#fff" : "#9ca3af",
                            textDecoration: "none", fontSize: 13, fontWeight: activo ? 700 : 500,
                            border: activo ? "1px solid rgba(59,130,246,0.25)" : "1px solid transparent",
                            transition: "all 0.15s", whiteSpace: "nowrap",
                            position: "relative",
                          }}>
                            {/* Icon badge 3D */}
                            <span style={{
                              width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                              background: item.iconBg || "linear-gradient(145deg,#1f2937,#374151)",
                              boxShadow: activo
                                ? (item.iconShadow || "0 4px 12px rgba(59,130,246,0.5)")
                                : "0 2px 6px rgba(0,0,0,0.4),inset 0 1px 0 rgba(255,255,255,0.12)",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 16,
                              transform: activo ? "scale(1.08)" : "scale(1)",
                              transition: "all 0.15s",
                            }}>
                              {item.icon}
                            </span>
                            {sidebarOpen && (
                              <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", fontSize: 13, color: activo ? "#fff" : "#9ca3af" }}>
                                {item.label}
                              </span>
                            )}
                            {!sidebarOpen && activo && (
                              <span style={{
                                position: "absolute", right: 4, top: "50%", transform: "translateY(-50%)",
                                width: 5, height: 5, borderRadius: "50%", background: "#3b82f6"
                              }} />
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* USUARIO + LOGOUT */}
          <div style={{
            padding: "12px 10px", flexShrink: 0,
            borderTop: "1px solid rgba(255,255,255,0.06)",
            background: "linear-gradient(0deg,rgba(0,0,0,0.2) 0%,transparent 100%)"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                background: "linear-gradient(145deg,#1d4ed8,#3b82f6)",
                boxShadow: "0 4px 10px rgba(59,130,246,0.45),inset 0 1px 0 rgba(255,255,255,0.2)",
                color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 800, fontSize: 13,
              }}>
                {iniciales}
              </div>
              {sidebarOpen && (
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: "#f1f5f9" }}>
                    {usuario.nombre}
                  </div>
                  <div style={{ fontSize: 11, color: "#64748b", textTransform: "capitalize", marginTop: 1 }}>{usuario.rol}</div>
                </div>
              )}
            </div>
            <button onClick={logout} style={{
              width: "100%", padding: sidebarOpen ? "9px" : "9px 0",
              background: "linear-gradient(135deg,#7f1d1d,#dc2626)",
              boxShadow: "0 3px 10px rgba(220,38,38,0.35)",
              color: "#fff", border: "none", borderRadius: 9,
              cursor: "pointer", fontWeight: 700, fontSize: 13, transition: "opacity 0.15s"
            }}>
              {sidebarOpen ? "🚪 Cerrar Sesión" : "🚪"}
            </button>
          </div>
        </aside>

        {/* ── MAIN ──────────────────────────────────────────────────────────── */}
        <main style={{ marginLeft: sidebarOpen ? 256 : 68, flex: 1, minHeight: "100vh", transition: "margin-left 0.25s ease" }}>
          {/* TOPBAR */}
          <div style={{
            background: "#fff", padding: "14px 28px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex", justifyContent: "space-between", alignItems: "center",
            position: "sticky", top: 0, zIndex: 50
          }}>
            <div style={{ fontSize: 15, color: "#555", fontWeight: 600 }}>
              {itemActivo?.icon} {itemActivo?.label || "Inicio"}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ fontSize: 13, color: "#888" }}>
                Rol: <b style={{ color: "#111", textTransform: "capitalize" }}>{usuario.rol}</b>
              </span>
              <span style={{ fontSize: 13, color: "#888" }}>📞 849-569-2027</span>
            </div>
          </div>

          <div>{children}</div>
        </main>

        {["gerente", "secretaria"].includes(usuario?.rol) && <AsistenteIA />}
      </body>
    </html>
  );
}