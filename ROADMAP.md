# Plan
Inspección completada. Origen vacío sin ramas ni historial, rama local desarrollo. Git, Node 25 y npm 11 disponibles. Docker y psql ausentes.
1. Entorno y CI. Validar compilación y pruebas.
2. Datos y seguridad. Verificar aislamiento de usuarios y roles.
3. Catálogo público. Confirmar marca, fotos, precios y contacto.
4. Administración. Probar CRUD y auditoría.
5. Almacenamiento. Confirmar plan Google, OAuth y R2.
6. Pedidos y simulación local. Verificar importes e idempotencia.
7. Pagos con autorización comercial y pruebas oficiales.
8. Reservas y álbumes sujetos a aprobación.
9. Producción tras auditoría, restauración probada y aprobación.

## Informe local del 11 de diciembre de 2026

- Fase 1 operativa en Windows. Nuevos manifiestos y lockfile, apps/web, apps/api, packages/shared, local.cmd, scripts, Dockerfile, infra, Compose, CI y documentación. No había archivos previos. Node 24.24.0 y npm 11.21.3 en .tools. PostgreSQL 17.12 portátil en node_modules mediante paquete beta, datos en .local. Docker y CI pendientes de validar.
- Fase 2 parcial. prisma/schema.prisma y migración inicial aplicada. Profile → Order ← Package, Publication y Audit. UUID, importes enteros en centavos, baja lógica del catálogo y RLS. Claves de desarrollo aleatorias. Pendiente Auth real, matriz de permisos, sesiones y resto del modelo.
- Fases 3 y 4 parciales. Catálogo, edición de combos y publicaciones, auditoría de cambios. Pendientes galería, páginas informativas, SEO prerenderizado, categorías, promociones y panel completo.
- Fase 5 parcial. Sharp, marca, WebP, almacenamiento privado local y scripts/google.ts para consulta OAuth de cuota sin persistir tokens. Google One personal confirmado. Pendientes credenciales, carga Drive y R2.
- Fase 6 parcial. Pedido de un combo por operación, consulta propia y simulación opcional por API sin validar. Pendientes carrito, múltiples ítems, pagos y pruebas de concurrencia. Fases 7 a 9 sin activar.
- Verificado con ESLint, TypeScript, Vite, cinco pruebas Vitest y dos Playwright. Studio responde por HTTP. Las pruebas dejan pedidos ficticios y registros de auditoría. Se corrigió bloqueo de conexiones locales ejecutando fuera del entorno restringido. Override de effect 3.22.6 por GHSA-7589-6fvf-x4pw. Auditoría npm sin hallazgos tras ajuste. Sin despliegue en producción.
- Siguiente paso recomendado. Confirmar proyecto Supabase de desarrollo y probar identidad y RLS con dos usuarios ficticios antes de usar datos reales. Ver docs/CUENTAS.md.

