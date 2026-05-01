# PacientesAPI — Prueba Técnica Full Stack

Sistema de gestión de pacientes compuesto por una API REST en .NET Core con SQL Server y una aplicación web en Angular con PrimeNG.

---

## Tabla de contenidos

- [Requisitos](#requisitos)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Backend — Instalación y configuración](#backend--instalación-y-configuración)
- [Frontend — Instalación y configuración](#frontend--instalación-y-configuración)
- [Arquitectura y decisiones técnicas](#arquitectura-y-decisiones-técnicas)
- [Endpoints de la API](#endpoints-de-la-api)
- [Pruebas unitarias](#pruebas-unitarias)

---

## Requisitos

### Backend
- [.NET SDK 10](https://dotnet.microsoft.com/download)
- [SQL Server 2022](https://www.microsoft.com/sql-server/sql-server-downloads) (Developer o Express)
- [SQL Server Management Studio (SSMS)](https://learn.microsoft.com/sql/ssms/download-sql-server-management-studio-ssms) _(opcional, para visualizar la base de datos)_

### Frontend
- [Node.js 22+](https://nodejs.org)
- [Angular CLI](https://angular.dev/tools/cli) — se instala con `npm install -g @angular/cli`

---

## Estructura del proyecto

```
PacientesAPI/                  ← Repositorio raíz
├── src/
│   └── PacientesAPI.API/      ← Proyecto Web API (.NET)
│       ├── Controllers/       ← PatientsController
│       ├── Data/              ← AppDbContext (Entity Framework)
│       ├── DTOs/              ← Objetos de transferencia de datos
│       ├── Models/            ← Entidad Patient
│       └── Migrations/        ← Migraciones EF Core
└── tests/
    └── PacientesAPI.Tests/    ← Pruebas unitarias (xUnit)

pacientes-frontend/            ← Proyecto Angular (repositorio separado o subcarpeta)
└── src/app/
    ├── core/
    │   ├── interceptors/      ← Interceptor global de errores HTTP
    │   └── services/          ← PatientService
    └── features/
        └── patients/
            └── components/
                ├── patient-list/    ← Listado con filtros y paginación
                ├── patient-form/    ← Formulario crear/editar
                └── patient-detail/  ← Vista de detalle
```

---

## Backend — Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd PacientesAPI
```

### 2. Configurar la cadena de conexión

Abre `src/PacientesAPI.API/appsettings.json` y ajusta la cadena de conexión si es necesario:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=PacientesDB;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

> Si tu instancia de SQL Server tiene un nombre diferente (ej. `localhost\SQLEXPRESS`), cámbialo en `Server=`.

### 3. Instalar la herramienta de migraciones

```bash
dotnet tool install --global dotnet-ef --version 10.0.0
```

### 4. Crear la base de datos

```bash
cd src/PacientesAPI.API
dotnet ef database update
```

Esto crea automáticamente la base de datos `PacientesDB` y la tabla `Patients` con todos sus campos e índices.

### 5. Crear el procedimiento almacenado

Abre SSMS, conéctate a `localhost`, selecciona la base de datos `PacientesDB` y ejecuta:

```sql
CREATE PROCEDURE sp_GetPatientsByCreatedAfter
    @FromDate DATETIME2
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        PatientId, DocumentType, DocumentNumber,
        FirstName, LastName, BirthDate,
        PhoneNumber, Email, CreatedAt
    FROM Patients
    WHERE CreatedAt > @FromDate
    ORDER BY CreatedAt DESC;
END
```

### 6. Ejecutar la API

```bash
dotnet run
```

La API estará disponible en `http://localhost:5138`.
La documentación Swagger estará en `http://localhost:5138/swagger`.

### 7. Ejecutar las pruebas del backend

```bash
cd tests/PacientesAPI.Tests
dotnet test
```

---

## Frontend — Instalación y configuración

### 1. Entrar a la carpeta del frontend

```bash
cd pacientes-frontend
```

### 2. Instalar dependencias

```bash
npm install --legacy-peer-deps
```

### 3. Verificar la URL del backend

Abre `src/app/core/services/patient.service.ts` y verifica que la URL apunte al puerto correcto:

```typescript
private apiUrl = 'http://localhost:5138/api/patients';
```

### 4. Ejecutar la aplicación

```bash
ng serve
```

La aplicación estará disponible en `http://localhost:4200`.

> **Importante:** el backend debe estar corriendo antes de iniciar el frontend.

### 5. Ejecutar las pruebas del frontend

```bash
ng test --watch=false
```

---

## Arquitectura y decisiones técnicas

### Backend

**Patrón utilizado: Controller → DbContext (sin capa de repositorio)**

Se optó por una arquitectura simplificada para una prueba técnica de este alcance. El `PatientsController` accede directamente al `AppDbContext` de Entity Framework Core, lo que reduce la cantidad de capas sin sacrificar legibilidad ni mantenibilidad para un proyecto de este tamaño.

**Entity Framework Core**
Se usa EF Core como ORM principal para las operaciones CRUD. Las migraciones permiten crear y versionar el esquema de la base de datos sin escribir SQL manual.

**DTOs (Data Transfer Objects)**
Se separaron los modelos de base de datos de los objetos que se exponen en la API (`PatientDto`, `CreatePatientDto`, `UpdatePatientDto`). Esto desacopla la capa de persistencia de la capa de presentación y permite validaciones independientes.

**Actualización parcial (PATCH semántico en PUT)**
El endpoint `PUT /api/patients/{id}` implementa actualización parcial: solo se actualizan los campos que vienen con valor en el body. Los campos `DocumentType` y `DocumentNumber` no son modificables para preservar la integridad del identificador del paciente.

**Procedimiento almacenado**
Se implementó `sp_GetPatientsByCreatedAfter` para cumplir el requerimiento de la prueba y demostrar la integración de EF Core con SQL raw.

**Validación de duplicados**
Se valida la unicidad de `(DocumentType, DocumentNumber)` tanto a nivel de base de datos (índice único) como a nivel de aplicación (verificación antes de insertar), retornando `409 Conflict` con un mensaje descriptivo.

**CORS**
Se habilitó CORS con política abierta (`AllowAll`) para facilitar el desarrollo local del frontend.

---

### Frontend

**Angular 20 con componentes standalone**
Se usaron componentes standalone (sin NgModules) siguiendo las convenciones modernas de Angular, lo que simplifica la estructura y mejora la carga lazy de rutas.

**PrimeNG 20**
Se eligió PrimeNG como biblioteca de UI por su integración nativa con Angular, su amplio conjunto de componentes (Table, Card, Button, Toast, ConfirmDialog, etc.) y su soporte para temas personalizables.

**Servicios por recurso**
Se creó un `PatientService` centralizado con `HttpClient` que encapsula toda la comunicación con la API. Esto facilita las pruebas unitarias mediante mocks.

**Interceptor de errores**
Se implementó un interceptor HTTP global que captura errores de red y de servidor, registrándolos en consola. Está preparado para mostrar notificaciones toast cuando se integre `MessageService` a nivel raíz.

**Lazy loading de rutas**
Cada componente se carga de forma diferida (`loadComponent`) para mejorar el tiempo de carga inicial de la aplicación.

**Formularios reactivos**
Se usaron `ReactiveFormsModule` con validaciones en el formulario de pacientes: campos requeridos, formato de email y deshabilitación del botón submit cuando el formulario es inválido.

---

## Endpoints de la API

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/patients` | Crear paciente (valida duplicados) |
| `GET` | `/api/patients` | Listar con paginación y filtros opcionales |
| `GET` | `/api/patients/{id}` | Obtener paciente por ID |
| `PUT` | `/api/patients/{id}` | Actualizar paciente (parcial o total) |
| `DELETE` | `/api/patients/{id}` | Eliminar paciente |
| `GET` | `/api/patients/created-after?fromDate=` | Pacientes creados después de una fecha (stored procedure) |

### Parámetros de paginación y filtros (`GET /api/patients`)

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `page` | int | Número de página (default: 1) |
| `pageSize` | int | Tamaño de página (default: 10) |
| `name` | string | Filtro por nombre (contiene) |
| `documentNumber` | string | Filtro por número de documento (exacto) |

---

## Pruebas unitarias

### Backend (xUnit — 5 pruebas)

| Prueba | Descripción |
|--------|-------------|
| `Create_ReturnsCreated_WhenPatientIsValid` | Verifica que se crea un paciente correctamente |
| `Create_ReturnsConflict_WhenDuplicateDocument` | Verifica la validación de duplicados |
| `GetById_ReturnsNotFound_WhenPatientDoesNotExist` | Verifica el 404 cuando no existe el paciente |
| `GetAll_ReturnsPaginatedResults` | Verifica la paginación del listado |
| `Delete_ReturnsNoContent_WhenPatientExists` | Verifica la eliminación correcta |

### Frontend (Jasmine/Karma — 9 pruebas)

| Componente | Pruebas |
|------------|---------|
| `AppComponent` | Creación del componente raíz |
| `PatientListComponent` | Creación, carga de pacientes en init, limpieza de filtros |
| `PatientFormComponent` | Creación, valores iniciales vacíos, validación de campos requeridos |
| `PatientDetailComponent` | Creación, carga del paciente por ID en init |
