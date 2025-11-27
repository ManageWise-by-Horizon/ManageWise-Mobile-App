# Guía de Creación de Proyectos

## 🎯 Descripción General

ManageWize ahora cuenta con dos formas de crear proyectos:

1. **Creación Manual** - Formulario simple y directo
2. **Generación con IA** - Gemini AI genera el proyecto completo automáticamente

---

## 📝 Creación Manual de Proyectos

### Navegación
`Proyectos → Botón "Nuevo Proyecto" → Crear Proyecto`

### Campos Requeridos
- **Nombre del Proyecto** (obligatorio)
- **Descripción** (obligatorio)
- **Estado Inicial**: Activo o En Espera

### Características
✅ Validación de campos en tiempo real  
✅ Permisos de propietario automáticos  
✅ Navegación directa al proyecto creado  
✅ Diseño responsive y accesible

---

## 🤖 Generación con IA (Gemini)

### Navegación
`Proyectos → Nuevo Proyecto → "Generar con IA"`

### Modelos Utilizados
La aplicación usa **Gemini 1.5 Flash** de Google AI, que ofrece:
- ✅ Respuestas rápidas (2-10 segundos)
- ✅ Alta calidad en generación de código y estructura
- ✅ Soporte para texto e imágenes
- ✅ Gratuito hasta 1500 requests/día

### Configuración Previa

#### 1. Obtener API Key de Gemini
1. Ve a [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Inicia sesión con tu cuenta de Google
3. Crea una nueva API key
4. Copia la clave generada

#### 2. Configurar en la Aplicación
Edita el archivo `.env` en la raíz del proyecto:

```env
GEMINI_API_KEY="tu-clave-real-de-gemini-aqui"
```

⚠️ **Importante**: Reinicia el servidor de Expo después de cambiar el `.env`

```bash
# Detén Expo (Ctrl+C) y reinicia:
npx expo start --clear
```

### Campos del Formulario

#### **Objetivo del Proyecto** (Obligatorio)
Describe claramente qué problema resolverá el proyecto.

**Ejemplo:**
```
Desarrollar un sistema de gestión de inventarios para 
optimizar el control de stock en tiempo real y reducir 
pérdidas por productos vencidos
```

#### **Contexto Adicional** (Opcional)
Información sobre usuarios, tecnologías, plazos, equipo, etc.

**Ejemplo:**
```
Para una empresa de retail con 50 empleados y 3 sucursales.
Stack técnico: React Native, Node.js, PostgreSQL
Plazo: 3 meses
Equipo: 3 desarrolladores, 1 diseñador, 1 product owner
```

#### **Restricciones** (Opcional)
Limitaciones de presupuesto, recursos, tecnología, etc.

**Ejemplo:**
```
Presupuesto limitado de $15,000 USD
Debe funcionar offline
Compatible con Android 10+ e iOS 14+
Máximo 20,000 productos en inventario
```

#### **Archivos Adjuntos** (Opcional)
Gemini puede extraer información de:
- 📄 **Documentos**: PDF, Word, TXT
- 📷 **Imágenes**: Screenshots, diagramas, mockups

**Límites:**
- Máximo 10 archivos
- 20MB por archivo

### Proceso de Generación

La IA generará automáticamente:

1. ✅ **Proyecto Base**
   - Nombre optimizado
   - Descripción detallada
   - Estado inicial: Activo

2. ✅ **Objetivos SMART**
   - 3-5 objetivos claros y medibles

3. ✅ **Product Backlog**
   - 5+ Historias de usuario
   - Prioridades (High/Medium/Low)
   - Story points estimados
   - Criterios de aceptación

4. ✅ **Timeline**
   - Duración estimada
   - Fases del proyecto
   - Entregables por fase

5. ✅ **OKRs (Objectives & Key Results)**
   - Objetivo principal
   - 3 resultados clave medibles
   - Duración: 90 días

6. ✅ **Permisos**
   - Propietario configurado automáticamente

### Log de Generación

Durante el proceso verás un log en tiempo real:
```
🤖 Iniciando generación con Gemini AI...
📝 Preparando información para Gemini...
🎯 Consultando a Gemini AI...
✅ Proyecto generado por IA
💾 Guardando proyecto en la base de datos...
🔐 Configurando permisos...
📋 Creando backlog y user stories...
🎯 Creando OKRs...
🎉 ¡Proyecto generado con éxito!
```

---

## 🔧 Arquitectura Técnica

### Archivos Creados

```
src/presentation/screens/dashboard/projects/
├── CreateProjectScreen.tsx      # Creación manual
└── AIGenerationScreen.tsx       # Generación con IA

src/infrastructure/services/
└── gemini.service.ts            # Integración con Gemini API
```

### Rutas de Navegación

```typescript
RootStackParamList {
  CreateProject: undefined          // Creación manual
  AIGeneration: undefined           // Generación con IA
  ProjectDetail: { projectId }      // Ver proyecto creado
}
```

### Flujo de Datos

```
Usuario → Formulario → Validación
    ↓
AIGenerationScreen / CreateProjectScreen
    ↓
geminiService.generateProject() (solo IA)
    ↓
API REST (POST /projects)
    ↓
Crear Permisos, Backlog, OKRs
    ↓
Navigation → ProjectDetail
```

---

## 🧪 Probar la Funcionalidad

### Prueba de Creación Manual
1. Inicia sesión con: `admin@managewize.com` / `Admin123!`
2. Ve a "Proyectos"
3. Toca "Nuevo Proyecto"
4. Completa el formulario
5. Toca "Crear Proyecto"
6. Verifica que navegue al detalle del proyecto

### Prueba de Generación con IA
1. Configura tu `GEMINI_API_KEY` en `.env`
2. Reinicia Expo
3. Ve a "Proyectos" → "Nuevo Proyecto" → "Generar con IA"
4. Completa el objetivo (mínimo)
5. Toca "Generar con IA"
6. Observa el log de generación
7. Verifica el proyecto creado con backlog y OKRs

---

## ⚠️ Troubleshooting

### Error: "Gemini API key is not configured"
**Solución:** Configura `GEMINI_API_KEY` en `.env` y reinicia Expo

### Error: "Failed to parse AI response"
**Solución:** Gemini no respondió con JSON válido. Intenta con un objetivo más específico.

### Error: "Error al crear el proyecto"
**Solución:** Verifica que el servidor mock API esté corriendo:
```bash
npm run server
# o
json-server --watch db.json --port 3001
```

### La generación tarda mucho
**Esperado:** Gemini puede tomar 10-30 segundos para generar proyectos complejos.

### No se crean historias de usuario
**Verificar:** La respuesta de Gemini en el log. Si no tiene `productBacklog`, no se crearán historias.

---

## 📊 Datos Generados por la IA

### Ejemplo de Respuesta de Gemini

```json
{
  "projectName": "Sistema de Gestión de Inventarios en Tiempo Real",
  "description": "Plataforma móvil para control de stock...",
  "objectives": [
    "Reducir pérdidas por productos vencidos en 40%",
    "Automatizar el registro de entradas/salidas",
    "Generar reportes en tiempo real"
  ],
  "productBacklog": [
    {
      "title": "Autenticación de usuarios",
      "description": "Sistema de login seguro...",
      "priority": "high",
      "storyPoints": 8,
      "acceptanceCriteria": [
        "Usuario puede iniciar sesión",
        "Contraseña encriptada"
      ]
    }
  ],
  "timeline": {
    "estimatedDuration": "12 semanas",
    "phases": [
      {
        "name": "Setup & Arquitectura",
        "duration": "2 semanas",
        "deliverables": ["Base de datos", "API REST"]
      }
    ]
  },
  "risks": [
    "Escalabilidad con muchos productos",
    "Sincronización offline"
  ],
  "successMetrics": [
    "Reducción de 40% en pérdidas",
    "95% de disponibilidad del sistema"
  ]
}
```

---

## 🚀 Próximas Mejoras

- [ ] Soporte para archivos adjuntos (extracción de texto con Gemini Vision)
- [ ] Generación de sprints automáticos
- [ ] Estimación de costos del proyecto
- [ ] Templates de proyectos predefinidos
- [ ] Colaboración en tiempo real durante la creación

---

## 📚 Recursos

- [Google Gemini API Docs](https://ai.google.dev/docs)
- [React Navigation](https://reactnavigation.org/)
- [Expo Document Picker](https://docs.expo.dev/versions/latest/sdk/document-picker/)
- [Expo Image Picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)

---

**¿Preguntas o problemas?** Abre un issue en el repositorio o contacta al equipo de desarrollo.
