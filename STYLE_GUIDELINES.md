# Style Guidelines - ManageWise

## Objetivo

Asegurar una comunicación visual coherente y profesional en todas las plataformas del proyecto (web, aplicación móvil y dashboards). El diseño se centraliza en Figma.

---

## 6.1.1. Guías de Estilo Generales

### 🎯 Branding

La identidad visual busca reflejar **innovación, agilidad y visión tecnológica**. El objetivo es posicionar a Horizon como un aliado estratégico en la transformación digital.

### 🔤 Tipografía

**Fuente seleccionada:** Poppins

| Uso | Estilo | Propósito |
|-----|--------|-----------|
| **Títulos y encabezados** | Poppins Semi-Bold | Dar jerarquía y claridad |
| **Cuerpo de texto** | Poppins Regular | Optimizada para legibilidad en pantallas |

### 🎨 Colores

La paleta cromática transmite innovación y confianza:

| Color | Código | Significado |
|-------|--------|-------------|
| **Violeta principal** | `#6C3FB3` | Creatividad e innovación |
| **Violeta profundo** | `#513274` | Solidez y profesionalismo |
| **Cian brillante** | `#08F1E5` | Tecnología y dinamismo |
| **Verde digital** | `#0DDA86` | Crecimiento y colaboración |

#### Paleta de Colores

```css
/* Colores principales */
--primary-violet: #6C3FB3;
--deep-violet: #513274;
--bright-cyan: #08F1E5;
--digital-green: #0DDA86;
```

### 📏 Espaciado (Spacing)

Se utiliza un **sistema de espaciado modular y uniforme** para garantizar la claridad y evitar la sobrecarga visual.

**Principios:**
- Espaciado consistente entre elementos
- Jerarquía visual clara
- Evitar aglomeración de información

### 💬 Tono de Comunicación

- **Estilo:** Profesional, inspirador y accesible
- **Lenguaje:** Claro y directo
- **Enfoque:** Evitar tecnicismos innecesarios
- **Objetivo:** Facilitar la comprensión para todos los usuarios

---

## 6.1.2. Guías de Estilo por Plataforma

### 🖥️ Guías de Estilo Web

La aplicación web y el dashboard deben ser **claros, simples y consistentes**.

#### Principios Clave

**1. Minimalismo**
- Interfaces limpias que priorizan tareas clave (sprints, métricas)
- Eliminar elementos distractores
- Enfoque en funcionalidad esencial

**2. Consistencia**
- Usar la misma tipografía en todas las pantallas
- Mantener colores coherentes
- Iconografía uniforme en todo el sistema

**3. Feedback**
- Retroalimentación visual inmediata tras cada interacción
- Mensajes textuales claros sobre el estado de las acciones
- Indicadores de progreso para operaciones largas

**4. Accesibilidad**
- Diseño adaptable a diferentes resoluciones
- Seguir pautas **WCAG** (Web Content Accessibility Guidelines)
- Soporte para lectores de pantalla
- Contraste adecuado para legibilidad

#### Componentes Web

```markdown
✓ Navegación clara y consistente
✓ Formularios con validación en tiempo real
✓ Tablas y listas con ordenamiento
✓ Dashboards con gráficos interactivos
✓ Modales y diálogos no intrusivos
```

---

### 📱 Guías de Estilo Móvil

La aplicación móvil se centra en **rapidez y portabilidad** para equipos remotos.

#### Principios Clave

**1. Acceso Directo**
- Atajos a funciones clave:
  - Backlog
  - Tareas
  - Notificaciones
- Menú de navegación rápida
- Acciones frecuentes en primer plano

**2. Gestos Intuitivos**
- **Botones amplios:** Fáciles de pulsar en pantallas táctiles
- **Swipe:** Para navegación entre pantallas y acciones rápidas
- **Tap prolongado:** Para opciones contextuales
- **Pull to refresh:** Para actualizar contenido

**3. Soporte Offline**
- Permitir creación y edición de tareas sin conexión
- Sincronización automática al recuperar conectividad
- Indicadores claros del estado de conexión
- Cache inteligente de datos frecuentes

#### Componentes Móviles

```markdown
✓ Navigation bar inferior para acceso rápido
✓ Cards deslizables para acciones
✓ Modales bottom sheet para opciones
✓ Notificaciones push configurables
✓ Gestos táctiles naturales
```

#### Optimizaciones Móviles

- **Performance:** Carga rápida y transiciones fluidas
- **Batería:** Uso eficiente de recursos
- **Datos:** Optimización de consumo de red
- **Tamaño:** Descarga e instalación ligera

---

### 🔄 Guías Multiplataforma

Garantizar una **experiencia fluida en cualquier dispositivo**.

#### Principios Clave

**1. Adaptabilidad**
- Interfaz optimizada para:
  - 📱 Móviles (320px - 767px)
  - 📱 Tablets (768px - 1023px)
  - 💻 Laptops (1024px - 1439px)
  - 🖥️ Pantallas grandes (1440px+)
- Diseño responsive con breakpoints definidos
- Componentes que se ajustan al espacio disponible

**2. Experiencia Continua**
- El usuario puede empezar una tarea en la web y continuarla en el móvil
- Sincronización en tiempo real entre dispositivos
- Estado persistente entre plataformas
- Notificaciones cross-platform

**3. Accesibilidad Universal**
- Compatibilidad con diferentes métodos de entrada:
  - 🖱️ Mouse (web)
  - 👆 Touch (móvil/tablet)
  - ⌨️ Teclado (web/accesibilidad)
  - 🎤 Voz (asistentes)
- Navegación accesible para todos los usuarios
- Atajos de teclado para usuarios avanzados

---

## 📐 Sistema de Diseño

### Componentes Reutilizables

| Componente | Descripción | Plataformas |
|------------|-------------|-------------|
| **Buttons** | Primario, Secundario, Texto, Icono | Web, Móvil |
| **Cards** | Contenedores de información | Web, Móvil |
| **Forms** | Inputs, Selects, Checkboxes | Web, Móvil |
| **Navigation** | Top bar, Side menu, Bottom nav | Web, Móvil |
| **Modals** | Diálogos, Sheets, Alerts | Web, Móvil |
| **Tables** | Listas, Grids, DataTables | Web |
| **Charts** | Gráficos, Métricas, Dashboards | Web, Móvil |

### Iconografía

- **Librería:** Expo Vector Icons (Ionicons, Material Icons)
- **Estilo:** Línea simple y minimalista
- **Tamaño:** 16px, 24px, 32px, 48px
- **Color:** Se adapta al contexto (primary, secondary, neutral)

---

## ✅ Checklist de Implementación

### Para Desarrolladores Web
- [ ] Implementar paleta de colores definida
- [ ] Usar tipografía Poppins en todos los textos
- [ ] Aplicar sistema de espaciado modular
- [ ] Garantizar diseño responsive
- [ ] Implementar feedback visual en interacciones
- [ ] Cumplir con pautas WCAG de accesibilidad
- [ ] Mantener consistencia en iconografía

### Para Desarrolladores Móviles
- [ ] Implementar navegación con gestos intuitivos
- [ ] Optimizar para pantallas táctiles (botones amplios)
- [ ] Implementar sincronización offline
- [ ] Configurar notificaciones push
- [ ] Optimizar performance y consumo de batería
- [ ] Implementar navigation bar inferior
- [ ] Usar componentes nativos cuando sea posible

### Para Diseñadores
- [ ] Mantener archivo Figma actualizado
- [ ] Documentar componentes reutilizables
- [ ] Crear variantes para diferentes estados
- [ ] Diseñar para múltiples resoluciones
- [ ] Incluir estados de error y carga
- [ ] Validar contraste de colores
- [ ] Crear guías de animación y transiciones

---

## 🎯 Principios de Diseño

### 1. Claridad
El diseño debe comunicar de forma clara y sin ambigüedades.

### 2. Consistencia
Los patrones de diseño deben ser predecibles y repetibles.

### 3. Eficiencia
Los usuarios deben completar tareas con el mínimo esfuerzo.

### 4. Flexibilidad
El sistema debe adaptarse a diferentes contextos y necesidades.

### 5. Feedback
El usuario debe recibir retroalimentación inmediata de sus acciones.

### 6. Accesibilidad
El diseño debe ser inclusivo y accesible para todos.

---

## 📚 Recursos

### Figma
- **Link de diseño:** [ManageWise Design System](#)
- **Componentes:** Biblioteca compartida
- **Prototipos:** Flujos interactivos

### Documentación Técnica
- **Expo Icons:** [expo.github.io/vector-icons](https://expo.github.io/vector-icons/)
- **WCAG Guidelines:** [w3.org/WAI/WCAG21/quickref](https://www.w3.org/WAI/WCAG21/quickref/)
- **React Native Design:** [reactnative.dev/docs/design](https://reactnative.dev/docs/design)

### Herramientas Recomendadas
- **Color Contrast Checker:** Para verificar accesibilidad
- **Figma Plugins:** Auto Layout, Color Palettes
- **Testing:** Lighthouse, Accessibility Scanner

---

## 🔄 Actualizaciones

Este documento debe revisarse y actualizarse periódicamente para reflejar evoluciones en el diseño y nuevas necesidades del producto.

**Última actualización:** Noviembre 14, 2025
**Versión:** 1.0
**Mantenido por:** Equipo Horizon
