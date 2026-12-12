import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { BrowserRouter, Link, useLocation } from "react-router-dom";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import {
  Aperture,
  ArrowUpRight,
  Images,
  BookOpen,
  UserRound,
  LogOut,
  ShoppingBag,
  Camera,
  Layers,
  Pencil,
  Trash2,
  Save,
  CircleDollarSign,
  Type,
  AlignLeft,
  KeyRound,
  LogIn,
  Plus,
  MapPin,
  Printer,
  Download,
  Frame,
  ImagePlus,
} from "lucide-react";
import { useForm } from "react-hook-form";
import "./style.css";
const client = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});
type Entry = {
  id: string;
  title: string;
  description: string;
  cents?: number;
  status?: string;
};
const money = (n: number) =>
  new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(n / 100);
const photos = import.meta.glob("./fotos/*.{webp,jpg,jpeg,png}", {
  eager: true,
  import: "default",
}) as Record<string, string>;
function Photo({
  name,
  label,
  admin,
}: {
  name: string;
  label: string;
  admin: boolean;
}) {
  const file = Object.entries(photos).find(([path]) =>
    path.startsWith("./fotos/" + name + "."),
  )?.[1];
  const [url, show] = useState("");
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  return (
    <figure className={"photo " + name}>
      {url || file ? (
        <img src={url || file} alt={label} />
      ) : (
        <>
          <div className="landscape" aria-hidden="true">
            <i />
            <b />
          </div>
          <figcaption>
            <Frame />
            {label}
          </figcaption>
        </>
      )}
      {admin && (
        <label className="preview">
          <ImagePlus />
          {url ? "Cambiar vista previa" : "Probar foto"}
          <input
            type="file"
            className="sr-only"
            accept="image/jpeg,image/webp,image/png"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) show(URL.createObjectURL(f));
            }}
          />
        </label>
      )}
    </figure>
  );
}
function Studio() {
  const { pathname } = useLocation();
  const [key, setKey] = useState("");
  const [notice, say] = useState("");
  const [edit, setEdit] = useState<Entry>();
  const { register, handleSubmit, reset } = useForm<Entry>();
  useEffect(() => {
    setEdit(undefined);
    reset({ title: "", description: "" });
    say("");
  }, [pathname, key, reset]);
  async function api(path: string, method = "GET", data?: unknown) {
    const r = await fetch("/api/v1/" + path, {
      method,
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    const result = await r.json();
    if (!r.ok) throw Error(result.error);
    return result;
  }
  const me = useQuery({
    queryKey: ["me", key],
    queryFn: () => api("me"),
    enabled: !!key,
  });
  const admin = me.data?.role === "ADMIN";
  const orders = pathname === "/cliente";
  const path = orders
    ? "orders"
    : pathname === "/publicaciones"
      ? "publications"
      : "packages";
  const list = useQuery<Entry[]>({
    queryKey: [path, key],
    queryFn: () => api(path),
    enabled: !orders || !!me.data,
  });
  async function change(route: string, method: string, data?: unknown) {
    try {
      await api(route, method, data);
      say(
        route === "orders"
          ? "Pedido pendiente. Revísalo en Mis pedidos."
          : "Cambios guardados",
      );
      setEdit(undefined);
      reset({ title: "", description: "" });
      await client.invalidateQueries();
    } catch (e) {
      say((e as Error).message);
    }
  }
  return (
    <>
      <header>
        <Link to="/" className="brand">
          <Aperture color="#dbbf8b" />
          {import.meta.env.VITE_BRAND || "ARGOEXPREESSFOTOGRAFÍA"}
        </Link>
        <nav>
          <Link to="/combos">
            <Layers />
            Combos
          </Link>
          <Link to="/publicaciones">
            <BookOpen />
            Publicaciones
          </Link>
          {me.data && (
            <Link to="/cliente">
              <ShoppingBag />
              Mis pedidos
            </Link>
          )}
          {key ? (
            <button
              onClick={() => {
                setKey("");
                client.clear();
                say("");
              }}
            >
              <LogOut />
              Salir
            </button>
          ) : (
            <Link to="/login" className="access">
              <UserRound />
              Acceder
            </Link>
          )}
        </nav>
      </header>
      <main>
        {pathname === "/" && (
          <section>
            <div className="intro">
              <small>
                <MapPin /> ECUADOR · ESTUDIO FOTOGRÁFICO
              </small>
              <h1>
                Historias que
                <br />
                <em>se quedan.</em>
              </h1>
              <p>Más de veinte años retratando familias y celebraciones.</p>
              <a href="#catalogo">
                Ver fotos y precios <ArrowUpRight />
              </a>
            </div>
            <Photo name="portada" label="Foto de portada" admin={admin} />
          </section>
        )}
        {pathname === "/login" && !me.data ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setKey(String(new FormData(e.currentTarget).get("token")));
            }}
          >
            <h2>
              <KeyRound /> Acceso de desarrollo
            </h2>
            <label>
              Clave local o token de sesión
              <input type="password" name="token" required />
            </label>
            <button>
              <LogIn />
              Entrar
            </button>
            {me.error && <p>Revisa la clave.</p>}
          </form>
        ) : (
          <>
            <h2 id="catalogo">
              {orders ? (
                <ShoppingBag />
              ) : path === "packages" ? (
                <Camera />
              ) : (
                <BookOpen />
              )}
              {orders
                ? "Mis pedidos"
                : path === "packages"
                  ? "Fotos y precios"
                  : "Publicaciones"}
            </h2>
            <small>
              <CircleDollarSign /> USD · PEDIDOS DE PRUEBA SIN COBROS
            </small>
            {admin && (
              <p>
                Probar foto solo muestra una vista previa temporal en este
                navegador.
              </p>
            )}
            <p role="status">
              {notice ||
                list.error?.message ||
                (list.isLoading
                  ? "Cargando…"
                  : list.data?.length === 0
                    ? "Todavía no hay registros."
                    : "")}
            </p>
            <div className="cards">
              {list.data?.map((item, i) => (
                <article key={item.id}>
                  {!orders && (
                    <Photo
                      key={item.id}
                      name={
                        item.id === "10000000-0000-4000-8000-000000000004"
                          ? "combo"
                          : item.id === "10000000-0000-4000-8000-000000000005"
                            ? "individual"
                            : item.id
                      }
                      label={item.title}
                      admin={admin}
                    />
                  )}
                  <div className="info">
                    <small>
                      {orders ? <ShoppingBag /> : <Images />} 0{i + 1} /{" "}
                      {item.status === "SIMULATED"
                        ? "SIMULADO"
                        : orders
                          ? "PENDIENTE"
                          : "ESTUDIO"}
                    </small>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    {item.cents && <strong>{money(item.cents)}</strong>}
                    {item.id === "10000000-0000-4000-8000-000000000004" && (
                      <div className="formats">
                        <span>
                          <Printer /> Impresas
                        </span>
                        <span>
                          <Download /> Digitales
                        </span>
                      </div>
                    )}
                    {!orders && admin ? (
                      <>
                        <button
                          onClick={() => {
                            setEdit(item);
                            reset(item);
                          }}
                        >
                          <Pencil />
                          Editar
                        </button>
                        <button
                          onClick={() =>
                            confirm("¿Retirar del catálogo?") &&
                            change("admin/" + path + "/" + item.id, "DELETE")
                          }
                        >
                          <Trash2 />
                          Retirar
                        </button>
                      </>
                    ) : (
                      path === "packages" &&
                      (me.data ? (
                        <button
                          onClick={() =>
                            change("orders", "POST", { packageId: item.id })
                          }
                        >
                          <ShoppingBag />
                          Registrar pedido
                        </button>
                      ) : (
                        <Link to="/login" className="choose">
                          <UserRound />
                          Acceder para elegir <ArrowUpRight />
                        </Link>
                      ))
                    )}
                  </div>
                </article>
              ))}
            </div>
            {admin && !orders && (
              <form
                key={path}
                onSubmit={handleSubmit(({ title, description, cents }) =>
                  change(
                    "admin/" + path + (edit ? "/" + edit.id : ""),
                    edit ? "PATCH" : "POST",
                    {
                      title,
                      description,
                      ...(path === "packages" ? { cents } : {}),
                    },
                  ),
                )}
              >
                <h3>
                  {edit ? <Pencil /> : <Plus />}
                  {edit ? "Editar" : "Agregar"}
                </h3>
                <label>
                  <Type />
                  Título
                  <input required {...register("title")} />
                </label>
                <label>
                  <AlignLeft />
                  Descripción
                  <input required {...register("description")} />
                </label>
                {path === "packages" && (
                  <label>
                    <CircleDollarSign />
                    Precio en centavos
                    <input
                      type="number"
                      min="1"
                      required
                      {...register("cents", { valueAsNumber: true })}
                    />
                  </label>
                )}
                <button>
                  <Save />
                  Guardar
                </button>
              </form>
            )}
          </>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <BrowserRouter>
      <Studio />
    </BrowserRouter>
  </QueryClientProvider>,
);
