# Cómo entrar a tus cuentas

## 1. Google Drive personal con Google One

Entra en [Drive](https://drive.google.com/) y revisa arriba a la derecha que sea la cuenta que paga el espacio. [Google One](https://one.google.com/storage) muestra el almacenamiento. El proyecto de Google Cloud identifica la aplicación. Los archivos seguirán en tu Drive. No necesitas contratar un bucket de Google Cloud.

1. En [Google Cloud](https://console.cloud.google.com/projectselector2/home/dashboard) revisa el selector. Si no tienes un proyecto dedicado, crea uno llamado Argoss Desarrollo. No actives facturación ni contrates servicios para esta prueba.
2. Con ese proyecto seleccionado, abre [Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com) y pulsa Habilitar.
3. Abre [Google Auth Platform](https://console.cloud.google.com/auth/overview). Completa nombre, correo de soporte y contacto. Elige público Externo, deja la aplicación en Pruebas y agrega tu Gmail en Usuarios de prueba. En Acceso a datos agrega únicamente https://www.googleapis.com/auth/drive.file.
4. En [Clientes](https://console.cloud.google.com/auth/clients) crea un ID OAuth de tipo Aplicación web. En URI de redireccionamiento autorizados pega exactamente `http://127.0.0.1:3000/api/v1/google/callback`. Guarda.
5. Copia el ID y secreto en GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET del archivo .env de ARGOSS. No pegues el JSON en el chat ni en Git. Mantén GOOGLE_REDIRECT_URI igual que en el paso anterior.
6. Detén la web con Ctrl+C para liberar 3000. Ejecuta `.\local.cmd run google:check`. Abre el enlace que muestra la terminal, selecciona tu cuenta y revisa los permisos. La prueba espera cinco minutos y consulta únicamente la cuota. El token se mantiene en memoria. No sube, mueve ni comparte fotos. Reinicia con `.\local.cmd run dev`.
7. Si aparece redirect_uri_mismatch revisa el puerto, el protocolo y 127.0.0.1 en ambos sitios. Si aparece acceso denegado comprueba el usuario de prueba. Puedes revocar permisos en [conexiones de Google](https://myaccount.google.com/connections).

Falta implementar la carga permanente, renovación cifrada y selección con Picker. Con drive.file una carpeta histórica no se vuelve accesible por copiar su enlace. No la hagas pública. Prueba primero con una foto ficticia.

[Alcances de Drive](https://developers.google.com/workspace/drive/api/guides/api-specific-auth) · [OAuth para servidor web](https://developers.google.com/identity/protocols/oauth2/web-server)

## 2. Supabase y PostgreSQL

Supabase incluye una base PostgreSQL por proyecto. No necesitas abrir una cuenta adicional de PostgreSQL. La base local de ARGOSS es independiente y no se sincroniza automáticamente.

1. Entra al [panel](https://supabase.com/dashboard). Usa tu método habitual de acceso. Si no recuerdas cuál era, revisa los correos de Supabase y las organizaciones del selector. Si aparece Argoss, abre ese proyecto y verifica que sea de desarrollo. No ejecutes migraciones sobre datos reales.
2. Si no existe, usa New project dentro de tu organización. Elige el plan gratuito si está disponible sin cargos, nombre argoss-dev, una región cercana y una contraseña única generada. Guárdala en tu gestor. Si se pide pagar, detente.
3. Dentro del proyecto, Table Editor muestra las tablas, SQL Editor permite consultas y Authentication → Users muestra usuarios. Para confirmar la base ejecuta únicamente `select current_database(), version();`. El panel de Supabase y el inicio de sesión de clientes son independientes.
4. Para una futura prueba separada, crea .env.cloud en ARGOSS sin sobrescribir .env. Configura NODE_ENV=production, AUTH_MODE=supabase, PORT=3000 y APP_URL con el origen de la web de ensayo. En Connect copia Project URL a SUPABASE_URL y en Settings → API Keys copia la clave publishable a SUPABASE_PUBLISHABLE_KEY. No hace falta service_role para verificar sesiones.
5. En Connect busca las conexiones PostgreSQL. Para este servidor persistente usa la conexión directa en DIRECT_URL si hay IPv6, o Session pooler en puerto 5432 si solo tienes IPv4. Para DATABASE_URL usa una conexión persistente directa o Session pooler con un rol de ejecución de permisos mínimos. Evita Transaction pooler para migraciones. Reemplaza el marcador de contraseña por su valor codificado para URL y verifica TLS con el certificado del proveedor. No uses la contraseña de Gmail.
6. Antes de aplicar migraciones revisa copias, privilegios y RLS. El esquema inicial bloquea acceso directo de clientes. Hace falta definir los permisos del rol de servidor y validar las políticas en un proyecto de prueba. El comando dev rechaza bases remotas a propósito. Prisma lee DIRECT_URL del entorno y .env por defecto, no selecciona .env.cloud automáticamente. No copies credenciales remotas a la configuración local.
7. La API ya contempla verificar un token de usuario con Supabase Auth. El formulario local todavía no registra usuarios ni solicita sesiones por correo. No introduzcas claves de API en el formulario de acceso.

[Prisma con Supabase](https://supabase.com/docs/guides/database/prisma) · [Claves del proyecto](https://supabase.com/docs/guides/api/api-keys)
