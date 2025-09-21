# 👁️ Eye Master - Aplicación de Eye Tracking con IA

Una aplicación web avanzada de eye tracking que permite a personas con movilidad reducida controlar la pantalla únicamente con el movimiento de los ojos. Incluye machine learning adaptativo, detección de parpadeos y algoritmos de procesamiento de imagen de última generación.

## � Características Principales

### 🎯 Eye Tracking Avanzado
- **Seguimiento de pupila en tiempo real** con algoritmos de procesamiento de imagen
- **Filtro Kalman** para suavizado de movimiento
- **Detección de parpadeo** para clicks automáticos
- **Calibración automática continua**

### 🧠 Machine Learning Adaptativo
- **Redes neuronales especializadas** (predictor de mirada, clicks y fatiga)
- **Aprendizaje por refuerzo** que se adapta al comportamiento del usuario
- **Ensemble learning** combinando múltiples modelos
- **Análisis de comportamiento** para optimización personalizada

### 🎨 Interfaz Accesible
- **Cursor virtual** con feedback visual en tiempo real
- **Teclado virtual** para entrada de texto
- **Controles de permanencia** (dwell time) configurables
- **Indicadores de estado** y confianza de detección

### 📊 Diagnóstico y Optimización
- **Estadísticas ML en tiempo real**
- **Diagnóstico automático** del sistema
- **Recomendaciones inteligentes**
- **Optimización automática** de rendimiento

## 🚀 Tecnologías Utilizadas

- **HTML5** - Canvas API, WebRTC, MediaDevices API
- **CSS3** - Animaciones, diseño responsivo, efectos visuales
- **JavaScript ES6+** - Clases, async/await, módulos
- **APIs Web Modernas**:
  - Face Detection API (con fallback)
  - getUserMedia para acceso a cámara
  - CustomEvents para comunicación entre componentes
  - localStorage para persistencia

## 📁 Estructura del Proyecto

```
eye_master/
├── index.html              # Aplicación principal
├── app.js                  # Lógica de la aplicación
├── eye-tracking.js         # Motor de eye tracking avanzado
├── ml-engine.js           # Sistema de machine learning
├── styles.css             # Estilos y animaciones
├── debug.html             # Herramientas de diagnóstico
├── simple.html            # Versión simplificada para testing
├── eye-tracking-simple.js # Versión básica del eye tracker
├── ml-engine-simple.js    # ML engine simplificado
└── README.md              # Este archivo
```

## 🛠️ Instalación y Uso

### Requisitos
- Navegador moderno con soporte para:
  - getUserMedia (acceso a cámara)
  - Canvas 2D
  - ES6+
- Cámara web funcional
- Buena iluminación

### Inicio Rápido

1. **Clona el repositorio**:
   ```bash
   git clone https://github.com/tu-usuario/eye_master.git
   cd eye_master
   ```

2. **Inicia un servidor local**:
   ```bash
   # Con Python 3
   python3 -m http.server 8080
   
   # Con Node.js
   npx serve .
   
   # Con PHP
   php -S localhost:8080
   ```

3. **Abre en el navegador**:
   ```
   http://localhost:8080
   ```

4. **Permite acceso a la cámara** cuando el navegador lo solicite

5. **Calibra el sistema** siguiendo las instrucciones en pantalla

## 🎮 Guía de Uso

### Primer Uso
1. **Calibración**: Sigue los puntos de calibración en pantalla
2. **Ajuste de sensibilidad**: Usa el control deslizante
3. **Prueba el cursor**: Mueve los ojos para controlar el cursor virtual

### Controles Avanzados
- **ML Stats**: Muestra estadísticas de machine learning
- **Optimización automática**: El sistema se ajusta automáticamente
- **Detección de parpadeo**: Parpadea para hacer click

### Configuración
- **Sensibilidad**: 1-10 (recomendado: 5-7)
- **Tiempo de permanencia**: 500-3000ms
- **Modo de click**: Parpadeo o tiempo de permanencia

## 🔧 Arquitectura Técnica

### Motor de Eye Tracking
```javascript
class EyeTracker {
    // Detección facial con Face Detection API
    // Procesamiento de imagen con filtros avanzados
    // Seguimiento de pupila con análisis de contornos
    // Filtrado Kalman para suavizado
}
```

### Sistema de Machine Learning
```javascript
class EyeTrackingML {
    // Redes neuronales especializadas
    // Aprendizaje por refuerzo con Q-table
    // Análisis de comportamiento del usuario
    // Predicciones en tiempo real
}
```

### Procesamiento de Imagen
- **Filtro Gaussiano** para reducción de ruido
- **Umbralización adaptativa** para diferentes iluminaciones
- **Detección de contornos** para identificar pupilas
- **Análisis de circularidad** para validación

## 📊 Características del ML

### Modelos Especializados
- **Predictor de Mirada**: Optimiza posición del cursor
- **Predictor de Clicks**: Anticipa intenciones de interacción  
- **Detector de Fatiga**: Monitorea cansancio ocular

### Algoritmos de Aprendizaje
- **Ensemble Learning**: Combina múltiples modelos
- **Reinforcement Learning**: Adapta comportamiento en tiempo real
- **Cross-validation**: Valida calidad del modelo
- **Anomaly Detection**: Detecta comportamientos inusuales

## 🎯 Casos de Uso

### Accesibilidad
- Personas con esclerosis lateral amiotrófica (ELA)
- Usuarios con parálisis cerebral
- Personas con lesiones medulares
- Cualquier usuario con movilidad limitada en extremidades superiores

### Aplicaciones
- **Navegación web** sin mouse ni teclado
- **Comunicación** mediante teclado virtual
- **Control de aplicaciones** accesibles
- **Gaming** adaptativo

## 🔍 Herramientas de Diagnóstico

### Debug Mode (`debug.html`)
- Test de compatibilidad del navegador
- Verificación de acceso a cámara
- Validación de carga de scripts
- Pruebas de APIs

### Simple Mode (`simple.html`)
- Versión simplificada para testing
- Simulación con movimiento del mouse
- Logs detallados de funcionamiento

## 📈 Rendimiento

### Optimizaciones
- **Procesamiento eficiente**: <30ms por frame
- **Memoria optimizada**: Limpieza automática de datos
- **Adaptación automática**: Reduce calidad si es necesario
- **Cachés inteligentes**: Para regiones de interés

### Métricas
- **FPS objetivo**: 30+ frames por segundo
- **Latencia**: <100ms desde movimiento ocular a cursor
- **Precisión**: >80% después de calibración
- **Estabilidad**: Filtrado de micro-movimientos

## �️ Privacidad y Seguridad

- **Procesamiento local**: Todo el análisis se hace en el navegador
- **Sin servidor**: No se envían datos a servidores externos
- **Datos temporales**: Solo se almacenan datos de calibración
- **Control total**: El usuario puede limpiar datos en cualquier momento

## 🤝 Contribución

### Para Desarrolladores
1. Fork el repositorio
2. Crea una rama para tu feature: `git checkout -b feature/nueva-funcionalidad`
3. Commit tus cambios: `git commit -am 'Agrega nueva funcionalidad'`
4. Push a la rama: `git push origin feature/nueva-funcionalidad`
5. Crea un Pull Request

### Áreas de Mejora
- Soporte para múltiples ojos
- Algoritmos de tracking más robustos
- Integración con hardware especializado
- Mejoras en el ML para diferentes etnias y edades

## � Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## � Créditos

Desarrollado con el objetivo de mejorar la accesibilidad digital mediante tecnologías web modernas y machine learning.

## 📞 Soporte

Para reportar bugs o solicitar features, por favor usa el sistema de Issues de GitHub.

---

**¡Construyamos un mundo digital más accesible! 🌍♿👁️**