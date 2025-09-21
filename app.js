// Aplicación Principal EyeControl
class EyeControlApp {
    constructor() {
        this.eyeTracker = new EyeTracker();
        // Crear un blinkDetector simple para evitar errores
        this.blinkDetector = {
            isEnabled: false,
            enable: () => { this.blinkDetector.isEnabled = true; },
            disable: () => { this.blinkDetector.isEnabled = false; }
        };
        this.virtualCursor = null;
        this.virtualKeyboard = null;
        this.dwellTimer = null;
        this.dwellTime = 1500; // ms
        this.currentTarget = null;
        this.isKeyboardVisible = false;
        this.activeInput = null;
        
        this.initializeApp();
    }

    initializeApp() {
        this.setupUI();
        this.bindEvents();
        this.setupVirtualCursor();
        this.setupVirtualKeyboard();
        console.log('EyeControl App inicializada');
    }

    setupUI() {
        // Referencias a elementos DOM
        this.elements = {
            startButton: document.getElementById('startButton'),
            statusIndicator: document.getElementById('statusIndicator'),
            statusDot: document.querySelector('.status-dot'),
            statusText: document.querySelector('.status-text'),
            sensitivityRange: document.getElementById('sensitivityRange'),
            sensitivityValue: document.getElementById('sensitivityValue'),
            dwellTimeRange: document.getElementById('dwellTimeRange'),
            dwellTimeValue: document.getElementById('dwellTimeValue'),
            blinkClick: document.getElementById('blinkClick'),
            virtualCursor: document.getElementById('virtualCursor'),
            virtualKeyboard: document.getElementById('virtualKeyboard'),
            testInput: document.getElementById('testInput'),
            testButtons: document.querySelectorAll('.test-btn')
        };
    }

    bindEvents() {
        // Botón de inicio/parada
        this.elements.startButton.addEventListener('click', () => {
            this.toggleTracking();
        });

        // Controles de sensibilidad
        this.elements.sensitivityRange.addEventListener('input', (e) => {
            const value = e.target.value;
            this.elements.sensitivityValue.textContent = value;
            this.eyeTracker.setSensitivity(parseInt(value));
        });

        // Controles de tiempo de permanencia
        this.elements.dwellTimeRange.addEventListener('input', (e) => {
            const value = e.target.value;
            this.elements.dwellTimeValue.textContent = value;
            this.dwellTime = parseInt(value);
        });

        // Control de parpadeo
        this.elements.blinkClick.addEventListener('change', (e) => {
            if (e.target.checked) {
                this.blinkDetector.enable();
            } else {
                this.blinkDetector.disable();
            }
        });

        // Control de entrenamiento ML
        const mlTrainingCheckbox = document.getElementById('mlTraining');
        mlTrainingCheckbox.addEventListener('change', (e) => {
            this.eyeTracker.toggleMLPrediction(e.target.checked);
        });

        // Botones ML
        document.getElementById('mlStatsBtn').addEventListener('click', () => {
            this.showMLStats();
        });

        document.getElementById('mlRecommendBtn').addEventListener('click', () => {
            this.applyMLRecommendations();
        });

        // Eventos de eye tracking
        document.addEventListener('gazeUpdate', (e) => {
            this.handleGazeUpdate(e.detail);
        });

        // Eventos del teclado virtual
        this.elements.testInput.addEventListener('focus', () => {
            this.showVirtualKeyboard();
        });

        // Eventos de botones de prueba
        this.elements.testButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleTestButtonClick(e.target);
            });
        });

        // Detectar cambios de foco para mostrar/ocultar teclado
        document.addEventListener('focusin', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                this.activeInput = e.target;
                this.showVirtualKeyboard();
            }
        });

        document.addEventListener('focusout', (e) => {
            // Delay para permitir clicks en el teclado virtual
            setTimeout(() => {
                if (!document.activeElement.classList.contains('key')) {
                    this.hideVirtualKeyboard();
                }
            }, 100);
        });
    }

    setupVirtualCursor() {
        this.virtualCursor = this.elements.virtualCursor;
    }

    setupVirtualKeyboard() {
        this.virtualKeyboard = this.elements.virtualKeyboard;
        
        // Configurar eventos de teclas
        const keys = document.querySelectorAll('.key');
        keys.forEach(key => {
            key.addEventListener('click', (e) => {
                this.handleVirtualKeyPress(e.target);
            });
        });
    }

    async toggleTracking() {
        try {
            if (!this.eyeTracker.isActive) {
                await this.startTracking();
            } else {
                this.stopTracking();
            }
        } catch (error) {
            this.showError(error.message);
        }
    }

    async startTracking() {
        try {
            this.updateStatus('Iniciando...', 'connecting');
            this.elements.startButton.disabled = true;
            
            await this.eyeTracker.startTracking();
            
            this.updateStatus('Conectado', 'connected');
            this.elements.startButton.textContent = 'Detener Eye Tracking';
            this.elements.startButton.disabled = false;
            this.virtualCursor.classList.add('active');
            
            console.log('Eye tracking iniciado correctamente');
        } catch (error) {
            this.updateStatus('Error de conexión', 'error');
            this.elements.startButton.disabled = false;
            throw error;
        }
    }

    stopTracking() {
        this.eyeTracker.stopTracking();
        this.updateStatus('Desconectado', 'disconnected');
        this.elements.startButton.textContent = 'Iniciar Eye Tracking';
        this.virtualCursor.classList.remove('active');
        this.clearDwellTimer();
        
        console.log('Eye tracking detenido');
    }

    updateStatus(text, status) {
        this.elements.statusText.textContent = text;
        this.elements.statusDot.className = 'status-dot';
        
        if (status === 'connected') {
            this.elements.statusDot.classList.add('connected');
        }
    }

    handleGazeUpdate(gazeData) {
        // Actualizar posición del cursor virtual
        this.updateVirtualCursor(gazeData.x, gazeData.y);
        
        // Detectar elemento bajo la mirada
        const elementUnderGaze = this.getElementUnderGaze(gazeData.x, gazeData.y);
        
        if (elementUnderGaze) {
            this.handleElementHover(elementUnderGaze);
        } else {
            this.clearDwellTimer();
        }
    }

    updateVirtualCursor(x, y) {
        // Limitar coordenadas a los límites de la pantalla
        const limitedX = Math.max(0, Math.min(window.innerWidth - 20, x));
        const limitedY = Math.max(0, Math.min(window.innerHeight - 20, y));
        
        // Usar transform para mejor rendimiento
        this.virtualCursor.style.transform = `translate(${limitedX}px, ${limitedY}px)`;
        
        // Actualizar también las propiedades left/top para compatibilidad
        this.virtualCursor.style.left = limitedX + 'px';
        this.virtualCursor.style.top = limitedY + 'px';
        
        // Actualizar estado visual basado en confianza de detección de pupila
        if (this.eyeTracker.pupilTracker) {
            const confidence = this.eyeTracker.pupilTracker.detectionConfidence;
            
            // Remover clases previas
            this.virtualCursor.classList.remove('high-confidence', 'low-confidence');
            
            // Agregar clase según confianza
            if (confidence > 0.7) {
                this.virtualCursor.classList.add('high-confidence');
            } else if (confidence < 0.4) {
                this.virtualCursor.classList.add('low-confidence');
            }
            
            // Actualizar indicadores en tiempo real
            this.updateTrackingIndicators(confidence);
        }
    }

    updateTrackingIndicators(confidence) {
        // Crear o actualizar indicadores de tracking
        let indicators = document.getElementById('trackingIndicators');
        if (!indicators) {
            indicators = document.createElement('div');
            indicators.id = 'trackingIndicators';
            indicators.className = 'tracking-indicators';
            document.body.appendChild(indicators);
        }
        
        const pupilStatus = this.eyeTracker.pupilTracker.blinkDetection.isBlinking ? 'Parpadeando' : 'Abierto';
        const confidencePercent = (confidence * 100).toFixed(0);
        
        indicators.innerHTML = `
            <div class="tracking-indicator">
                <div class="indicator-dot ${confidence > 0.5 ? 'active' : ''}"></div>
                <span>Pupila: ${confidencePercent}%</span>
            </div>
            <div class="tracking-indicator">
                <div class="indicator-dot ${!this.eyeTracker.pupilTracker.blinkDetection.isBlinking ? 'active' : ''}"></div>
                <span>Ojo: ${pupilStatus}</span>
            </div>
        `;
    }

    getElementUnderGaze(x, y) {
        // Ocultar temporalmente el cursor para hacer el hit test
        this.virtualCursor.style.pointerEvents = 'none';
        const element = document.elementFromPoint(x, y);
        this.virtualCursor.style.pointerEvents = 'auto';
        
        return element;
    }

    handleElementHover(element) {
        // Si es un elemento interactivo, iniciar timer de permanencia
        if (this.isInteractiveElement(element)) {
            if (this.currentTarget !== element) {
                this.clearDwellTimer();
                this.currentTarget = element;
                this.startDwellTimer(element);
            }
        } else {
            this.clearDwellTimer();
        }
    }

    isInteractiveElement(element) {
        const interactiveTags = ['BUTTON', 'INPUT', 'A', 'SELECT', 'TEXTAREA'];
        const interactiveClasses = ['key', 'test-btn', 'start-btn'];
        
        return interactiveTags.includes(element.tagName) ||
               interactiveClasses.some(cls => element.classList.contains(cls)) ||
               element.onclick !== null ||
               element.getAttribute('role') === 'button';
    }

    startDwellTimer(element) {
        // Agregar clase visual de permanencia
        element.classList.add('dwell-progress');
        element.style.setProperty('--dwell-time', this.dwellTime + 'ms');
        
        // Mostrar feedback visual en el cursor
        this.virtualCursor.classList.add('dwelling');
        
        this.dwellTimer = setTimeout(() => {
            this.performDwellClick(element);
        }, this.dwellTime);
    }

    clearDwellTimer() {
        if (this.dwellTimer) {
            clearTimeout(this.dwellTimer);
            this.dwellTimer = null;
        }
        
        if (this.currentTarget) {
            this.currentTarget.classList.remove('dwell-progress');
            this.currentTarget = null;
        }
        
        this.virtualCursor.classList.remove('dwelling');
    }

    performDwellClick(element) {
        this.clearDwellTimer();
        
        // Registrar acción para ML
        this.eyeTracker.recordUserAction('dwell_click', element);
        
        // Simular click
        element.click();
        
        // Feedback visual
        element.classList.add('clicked');
        setTimeout(() => {
            element.classList.remove('clicked');
        }, 300);
        
        console.log('Dwell click realizado en:', element);
    }

    handleTestButtonClick(button) {
        const buttonText = button.textContent;
        console.log('Botón clickeado:', buttonText);
        
        // Feedback visual específico
        button.style.background = '#ff9800';
        setTimeout(() => {
            button.style.background = '';
        }, 500);
    }

    showVirtualKeyboard() {
        if (!this.isKeyboardVisible) {
            this.virtualKeyboard.classList.remove('hidden');
            this.isKeyboardVisible = true;
        }
    }

    hideVirtualKeyboard() {
        if (this.isKeyboardVisible && !this.activeInput) {
            this.virtualKeyboard.classList.add('hidden');
            this.isKeyboardVisible = false;
        }
    }

    handleVirtualKeyPress(keyElement) {
        const key = keyElement.getAttribute('data-key');
        
        if (!this.activeInput) return;
        
        // Registrar acción para ML
        this.eyeTracker.recordUserAction('virtual_key_press', keyElement);
        
        // Feedback visual
        keyElement.classList.add('active');
        setTimeout(() => {
            keyElement.classList.remove('active');
        }, 150);
        
        // Procesar tecla
        if (key === 'backspace') {
            const currentValue = this.activeInput.value;
            this.activeInput.value = currentValue.slice(0, -1);
        } else if (key === ' ') {
            this.activeInput.value += ' ';
        } else {
            this.activeInput.value += key;
        }
        
        // Disparar evento de input para compatibilidad
        const inputEvent = new Event('input', { bubbles: true });
        this.activeInput.dispatchEvent(inputEvent);
        
        console.log('Tecla virtual presionada:', key);
    }

    showError(message) {
        alert('Error: ' + message);
        console.error('Error en EyeControl:', message);
    }

    // Métodos para futuras funcionalidades
    async calibrateSystem() {
        console.log('Iniciando calibración del sistema...');
        // Implementar rutina de calibración
        return await this.eyeTracker.calibrate();
    }

    // Mostrar estadísticas ML avanzadas
    showMLStats() {
        const stats = this.eyeTracker.getMLStats();
        const recommendations = this.eyeTracker.getMLRecommendations();
        
        const statsHtml = `
            <div class="ml-stats-panel">
                <h3>🧠 Machine Learning Avanzado</h3>
                
                <div class="stats-grid">
                    <div class="stat-section">
                        <h4>📊 Estadísticas de Modelos</h4>
                        <div class="stat-item">
                            <strong>Puntos de entrenamiento:</strong> ${stats.trainingDataPoints}
                        </div>
                        <div class="stat-item">
                            <strong>Modelo de Mirada:</strong> ${(stats.models?.gaze?.accuracy * 100 || 0).toFixed(1)}%
                        </div>
                        <div class="stat-item">
                            <strong>Predictor de Click:</strong> ${(stats.models?.click?.accuracy * 100 || 0).toFixed(1)}%
                        </div>
                        <div class="stat-item">
                            <strong>Detector de Fatiga:</strong> ${(stats.models?.fatigue?.accuracy * 100 || 0).toFixed(1)}%
                        </div>
                        <div class="stat-item">
                            <strong>Estado:</strong> ${stats.isTraining ? '🔄 Entrenando...' : '✅ Activo'}
                        </div>
                    </div>
                    
                    <div class="stat-section">
                        <h4>🎯 Análisis de Comportamiento</h4>
                        <div class="stat-item">
                            <strong>Persistencia de mirada:</strong> ${(stats.userBehavior.gazePersistence * 100).toFixed(0)}%
                        </div>
                        <div class="stat-item">
                            <strong>Tiempo de reacción:</strong> ${stats.userBehavior.reactionTime}ms
                        </div>
                        <div class="stat-item">
                            <strong>Puntuación de precisión:</strong> ${(stats.userBehavior.precisionScore * 100).toFixed(0)}%
                        </div>
                        <div class="stat-item">
                            <strong>Ojo dominante:</strong> ${stats.userBehavior.dominantEye}
                        </div>
                        <div class="stat-item">
                            <strong>Estilo de movimiento:</strong> ${stats.userBehavior.eyeMovementStyle}
                        </div>
                    </div>
                </div>
                
                <div class="recommendations-section">
                    <h4>🎯 Recomendaciones Inteligentes</h4>
                    <div class="recommendation-grid">
                        <div class="recommendation-item">
                            <strong>Sensibilidad óptima:</strong> ${recommendations.sensitivity}
                            <span class="confidence">(Confianza: ${(recommendations.confidence * 100).toFixed(0)}%)</span>
                        </div>
                        <div class="recommendation-item">
                            <strong>Tiempo de permanencia:</strong> ${recommendations.dwellTime}ms
                        </div>
                        <div class="recommendation-item">
                            <strong>Estado de fatiga:</strong> 
                            <span class="fatigue-${recommendations.fatigue}">${recommendations.fatigue}</span>
                        </div>
                        <div class="recommendation-item">
                            <strong>Calibración necesaria:</strong> ${recommendations.calibrationNeeded ? '⚠️ Sí' : '✅ No'}
                        </div>
                    </div>
                    
                    ${recommendations.improvements.length > 0 ? `
                        <h4>💡 Mejoras Sugeridas</h4>
                        <div class="improvements-list">
                            ${recommendations.improvements.map(imp => `
                                <div class="improvement-item">🔧 ${imp}</div>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
                
                <div class="ml-controls">
                    <button onclick="eyeControlApp.applyMLRecommendations()" class="btn-primary">
                        🚀 Aplicar Recomendaciones
                    </button>
                    <button onclick="eyeControlApp.performAdvancedCalibration()" class="btn-secondary">
                        🎯 Calibración Avanzada
                    </button>
                    <button onclick="eyeControlApp.saveMLProgress()" class="btn-success">
                        💾 Guardar Progreso
                    </button>
                    <button onclick="eyeControlApp.exportMLData()" class="btn-info">
                        📊 Exportar Datos
                    </button>
                    <button onclick="eyeControlApp.resetMLModel()" class="btn-danger">
                        🔄 Reset Modelo
                    </button>
                </div>
            </div>
        `;
        
        this.showMLPanel(statsHtml);
    }

    async performAdvancedCalibration() {
        alert('Iniciando calibración avanzada de 9 puntos...');
        // Implementar calibración avanzada
        console.log('Advanced calibration started');
    }

    exportMLData() {
        const stats = this.eyeTracker.getMLStats();
        const data = {
            timestamp: new Date().toISOString(),
            stats: stats,
            recommendations: this.eyeTracker.getMLRecommendations(),
            trainingDataSize: stats.trainingDataPoints,
            sessionDuration: Date.now() - this.sessionStartTime
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `eyecontrol-ml-report-${Date.now()}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        console.log('ML data exported');
    }

    // Nuevos métodos para tracking de pupila mejorado
    getHealthLabel(health) {
        const labels = {
            'good': '✅ Excelente',
            'fair': '⚠️ Regular',
            'poor': '❌ Deficiente'
        };
        return labels[health] || 'Desconocido';
    }

    optimizePupilTracking() {
        this.eyeTracker.optimizeTrackingPerformance();
        alert('🎯 Optimización de tracking aplicada');
        
        // Actualizar estadísticas después de la optimización
        setTimeout(() => {
            this.showMLStats();
        }, 1000);
    }

    calibratePupilDetection() {
        const params = this.eyeTracker.pupilTracker.pupilDetectionParams;
        
        // Ajustar parámetros basándose en las condiciones actuales
        const trackingStats = this.eyeTracker.getTrackingStats();
        
        if (trackingStats.averageConfidence < 0.6) {
            // Reducir exigencias para mejorar detección
            params.contrastThreshold *= 0.9;
            params.circularityThreshold *= 0.95;
            params.minRadius = Math.max(6, params.minRadius - 1);
        } else if (trackingStats.averageConfidence > 0.85) {
            // Aumentar precisión
            params.contrastThreshold = Math.min(0.6, params.contrastThreshold * 1.1);
            params.circularityThreshold = Math.min(0.9, params.circularityThreshold * 1.05);
        }
        
        alert('📐 Calibración de detección de pupila ajustada');
        console.log('Pupil detection calibrated:', params);
    }

    resetPupilTracker() {
        if (confirm('¿Estás seguro de que quieres reiniciar el tracker de pupila? Se perderán los datos de calibración.')) {
            // Reiniciar configuración del tracker
            this.eyeTracker.pupilTracker.lastKnownPosition = { x: 0, y: 0 };
            this.eyeTracker.pupilTracker.detectionConfidence = 0;
            this.eyeTracker.pupilTracker.velocityFilter = new KalmanFilter();
            
            // Reiniciar parámetros a valores por defecto
            const params = this.eyeTracker.pupilTracker.pupilDetectionParams;
            params.minRadius = 8;
            params.maxRadius = 25;
            params.edgeThreshold = 50;
            params.contrastThreshold = 0.4;
            params.circularityThreshold = 0.7;
            
            alert('🔄 Tracker de pupila reiniciado');
            console.log('Pupil tracker reset to defaults');
        }
    }

    showBlinkFeedback(x, y) {
        // Crear feedback visual para parpadeo
        const feedback = document.createElement('div');
        feedback.className = 'blink-feedback';
        feedback.style.cssText = `
            position: fixed;
            left: ${x - 15}px;
            top: ${y - 15}px;
            width: 30px;
            height: 30px;
            border: 3px solid #51cf66;
            border-radius: 50%;
            background: rgba(81, 207, 102, 0.2);
            z-index: 10000;
            pointer-events: none;
            animation: blinkFeedbackAnimation 0.6s ease-out forwards;
        `;
        
        document.body.appendChild(feedback);
        
        // Remover después de la animación
        setTimeout(() => {
            if (feedback.parentNode) {
                feedback.parentNode.removeChild(feedback);
            }
        }, 600);
    }

    showMLPanel(content) {
        // Crear panel flotante para estadísticas ML
        let panel = document.getElementById('mlStatsPanel');
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'mlStatsPanel';
            panel.className = 'ml-stats-floating-panel';
            document.body.appendChild(panel);
        }
        
        panel.innerHTML = content + '<button onclick="this.parentElement.style.display=\'none\'">Cerrar</button>';
        panel.style.display = 'block';
    }

    applyMLRecommendations() {
        const recommendations = this.eyeTracker.getMLRecommendations();
        
        // Aplicar sensibilidad recomendada
        this.elements.sensitivityRange.value = recommendations.sensitivity;
        this.elements.sensitivityValue.textContent = recommendations.sensitivity;
        this.eyeTracker.setSensitivity(recommendations.sensitivity);
        
        // Aplicar tiempo de permanencia recomendado
        this.elements.dwellTimeRange.value = recommendations.dwellTime;
        this.elements.dwellTimeValue.textContent = recommendations.dwellTime;
        this.dwellTime = recommendations.dwellTime;
        
        console.log('Recomendaciones ML aplicadas:', recommendations);
        alert('¡Configuración optimizada aplicada con Machine Learning!');
    }

    saveMLProgress() {
        this.eyeTracker.saveMLData();
        console.log('Progreso ML guardado');
        alert('Progreso de entrenamiento guardado exitosamente');
    }

    resetMLModel() {
        if (confirm('¿Estás seguro de que quieres resetear el modelo de Machine Learning? Se perderá todo el progreso.')) {
            this.eyeTracker.resetMLModel();
            console.log('Modelo ML reseteado');
            alert('Modelo de Machine Learning reseteado');
        }
    }

    exportSettings() {
        const settings = {
            sensitivity: this.eyeTracker.sensitivity,
            dwellTime: this.dwellTime,
            blinkEnabled: this.blinkDetector.isEnabled
        };
        
        const dataStr = JSON.stringify(settings, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'eyecontrol-settings.json';
        link.click();
        
        URL.revokeObjectURL(url);
    }

    importSettings(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const settings = JSON.parse(e.target.result);
                this.applySettings(settings);
            } catch (error) {
                this.showError('Error al importar configuración: ' + error.message);
            }
        };
        reader.readAsText(file);
    }

    applySettings(settings) {
        if (settings.sensitivity) {
            this.elements.sensitivityRange.value = settings.sensitivity;
            this.elements.sensitivityValue.textContent = settings.sensitivity;
            this.eyeTracker.setSensitivity(settings.sensitivity);
        }
        
        if (settings.dwellTime) {
            this.elements.dwellTimeRange.value = settings.dwellTime;
            this.elements.dwellTimeValue.textContent = settings.dwellTime;
            this.dwellTime = settings.dwellTime;
        }
        
        if (typeof settings.blinkEnabled === 'boolean') {
            this.elements.blinkClick.checked = settings.blinkEnabled;
            if (settings.blinkEnabled) {
                this.blinkDetector.enable();
            } else {
                this.blinkDetector.disable();
            }
        }
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.eyeControlApp = new EyeControlApp();
    console.log('EyeControl App cargada y lista para usar');
});

// Manejo de errores globales
window.addEventListener('error', (e) => {
    console.error('Error global en EyeControl:', e.error);
});

// Compatibilidad y polyfills
if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    console.error('getUserMedia no es compatible con este navegador');
    alert('Tu navegador no es compatible con las funciones de cámara necesarias para EyeControl.');
}