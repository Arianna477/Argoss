# ARGOSS · Fotografía en Ecuador

Desarrollo local en Windows x64. React, Vite, Tailwind, Express, TypeScript, Prisma y PostgreSQL 17. El catálogo incluye 10 fotos impresas y digitales por $40 o una foto individual por $5. Los pedidos son de prueba. Consulta [cómo colocar fotos](apps/web/src/fotos/README.md). No hay cobros.

## En esta computadora

En PowerShell dentro de ARGOSS, si la web ya está abierta no inicies otra copia.

```powershell
.\local.cmd run dev
```

Abre http://127.0.0.1:5173 y pulsa Acceder. Abre el archivo privado .local/accounts.json en tu editor. Copia solo el valor entre comillas de client para comprar o de admin para editar. Salir borra la sesión en la interfaz. Las claves locales sirven exclusivamente para pruebas.

Para revisar las tablas abre otra terminal aquí y ejecuta `.\local.cmd run db:studio`. Visita http://localhost:5555 y cierra Studio con Ctrl+C al terminar. No compartas el puerto ni edites las tablas de permisos. Los datos viven en .local/pg. Para detener la web y la API pulsa Ctrl+C y ejecuta `.\local.cmd run db:stop`. Conserva .env junto con la base.

## Instalación desde otra copia

En Windows instala Git y Node 24 LTS desde git-scm.com y nodejs.org si faltan. Clona el proyecto con `git clone https://github.com/Arianna477/Argoss.git` y entra en Argoss. Desde la raíz vacía de dependencias ejecuta una vez lo siguiente.

```powershell
npm.cmd install --prefix .tools --cache .cache --ignore-scripts node-win-x64@24 npm@11
.\local.cmd ci
$p=[guid]::NewGuid().ToString('N')
(Get-Content .env.example) -replace 'LOCAL_PASSWORD',$p | Set-Content .env -Encoding utf8
.\local.cmd run db:generate
.\local.cmd run dev
```

Dev arranca PostgreSQL en 55432, aplica migraciones pendientes, inserta dos opciones si faltan, inicia Express en 3000 y Vite en 5173. Si el puerto está ocupado revisa si ya está abierto. Si falla la contraseña, recupera el .env usado al crear el clúster. Evita reinicializarlo. Si falta el cliente ejecuta db:generate. En otro sistema con Node 24 usa npm en lugar de .\local.cmd y arranca PostgreSQL previamente. Usa la misma contraseña en ambas URL locales.

## Comandos y configuración

Usa `.\local.cmd run` seguido de check (lint, typecheck, build, test), test:e2e (con web activa y Edge instalado), format, db:migrate (aplica migraciones mediante DIRECT_URL) o db:seed (solo local). Para definir otra migración, trabaja en una base desechable y revisa el SQL antes de desplegarlo.

.env.example describe el entorno. APP_URL limita el origen del navegador. VITE_BRAND es público. Las URL y credenciales de servicios son privadas. Conserva los puertos indicados para el proxy local. PAYMENT_MODE=simulation habilita solo en desarrollo POST /api/v1/orders/{id}/simulate y nunca acredita dinero. STORAGE_PROVIDER solo admite almacenamiento local en esta versión.

[Guía de Google y Supabase](docs/CUENTAS.md) · [Arquitectura](docs/ARCHITECTURE.md) · [Estado](ROADMAP.md) · [Seguridad](SECURITY.md)

## Contenedores y despliegue

Docker Desktop es opcional para Windows. Si decides instalarlo fuera de ARGOSS, descarga Docker Desktop para Windows desde docker.com, habilita WSL 2 cuando lo solicite y comprueba docker compose version. Para Linux con Docker, configura POSTGRES_PASSWORD en .env con la misma contraseña local y ejecuta docker compose up -d db antes de npm run dev. No uses dos servidores en 55432.

El Dockerfile tiene destinos api y web. Para ensayo aislado con Supabase prepara .env.cloud privado y usa docker compose --profile cloud build, después docker compose --profile cloud up api web. El perfil requiere migraciones previas y APP_URL=http://127.0.0.1:8080. No se ha validado Docker, GitHub Actions ni Render. Antes de desplegar se requieren autenticación de usuario final, secretos gestionados, TLS, copias verificadas, revisión de permisos y autorización.


