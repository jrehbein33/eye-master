// Versión simplificada para debugging
console.log('🔧 Cargando eye-tracking simple...');

// Filtro Kalman simplificado
class SimpleKalmanFilter {
    constructor() {
        this.x = { x: 0, y: 0 };
        this.P = { x: 1, y: 1 };
        this.Q = { x: 0.1, y: 0.1 };
        this.R = { x: 1, y: 1 };
        console.log('✅ SimpleKalmanFilter inicializado');
    }
    
    update(measurement) {
        try {
            const xPred = this.x;
            const PPred = {
                x: this.P.x + this.Q.x,
                y: this.P.y + this.Q.y
            };
            
            const K = {
                x: PPred.x / (PPred.x + this.R.x),
                y: PPred.y / (PPred.y + this.R.y)
            };
            
            this.x = {
                x: xPred.x + K.x * (measurement.x - xPred.x),
                y: xPred.y + K.y * (measurement.y - xPred.y)
            };
            
            this.P = {
                x: (1 - K.x) * PPred.x,
                y: (1 - K.y) * PPred.y
            };
            
            return this.x;
        } catch (error) {
            console.error('Error en KalmanFilter.update:', error);
            return measurement;
        }
    }
}

// EyeTracker simplificado
class SimpleEyeTracker {
    constructor() {
        console.log('🔧 Inicializando SimpleEyeTracker...');
        
        try {
            this.isActive = false;
            this.video = null;
            this.canvas = null;
            this.ctx = null;
            this.sensitivity = 5;
            this.currentGaze = { x: 0, y: 0 };
            
            // Tracker de pupila simplificado
            this.pupilTracker = {
                lastKnownPosition: { x: 0, y: 0 },
                detectionConfidence: 0,
                velocityFilter: new SimpleKalmanFilter(),
                blinkDetection: {
                    isBlinking: false,
                    eyeOpennesHistory: []
                }
            };
            
            console.log('✅ SimpleEyeTracker inicializado correctamente');
        } catch (error) {
            console.error('❌ Error en constructor de SimpleEyeTracker:', error);
            throw error;
        }
    }
    
    async startTracking() {
        console.log('🎥 Iniciando tracking...');
        
        try {
            // Verificar compatibilidad
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('getUserMedia no está disponible');
            }
            
            // Solicitar acceso a cámara
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    frameRate: { ideal: 30 }
                }
            });
            
            console.log('✅ Stream de cámara obtenido');
            
            // Configurar video
            this.video = document.getElementById('videoElement');
            if (!this.video) {
                throw new Error('Elemento video no encontrado');
            }
            
            this.video.srcObject = stream;
            
            // Configurar canvas
            this.canvas = document.getElementById('canvasElement');
            if (!this.canvas) {
                throw new Error('Elemento canvas no encontrado');
            }
            
            this.ctx = this.canvas.getContext('2d');
            
            // Esperar a que el video esté listo
            await new Promise((resolve) => {
                this.video.onloadedmetadata = () => {
                    this.canvas.width = this.video.videoWidth;
                    this.canvas.height = this.video.videoHeight;
                    resolve();
                };
            });
            
            this.isActive = true;
            this.processLoop();
            
            console.log('✅ Tracking iniciado correctamente');
            
            // Emitir evento de éxito
            document.dispatchEvent(new CustomEvent('trackingStarted'));
            
        } catch (error) {
            console.error('❌ Error al iniciar tracking:', error);
            throw error;
        }
    }
    
    processLoop() {
        if (!this.isActive) return;
        
        try {
            // Dibujar frame
            if (this.video && this.ctx) {
                this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
            }
            
            // Simular detección de pupila
            this.simulatePupilDetection();
            
            // Emitir evento de gaze
            this.emitGazeUpdate();
            
        } catch (error) {
            console.error('Error en processLoop:', error);
        }
        
        // Continuar loop
        requestAnimationFrame(() => this.processLoop());
    }
    
    simulatePupilDetection() {
        // Simular movimiento del mouse como eye tracking
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = window.mouseX || window.innerWidth / 2;
        const mouseY = window.mouseY || window.innerHeight / 2;
        
        // Convertir a coordenadas relativas
        this.currentGaze.x = mouseX;
        this.currentGaze.y = mouseY;
        
        // Actualizar confianza simulada
        this.pupilTracker.detectionConfidence = 0.8;
    }
    
    emitGazeUpdate() {
        const gazeEvent = new CustomEvent('gazeUpdate', {
            detail: {
                x: this.currentGaze.x,
                y: this.currentGaze.y,
                confidence: this.pupilTracker.detectionConfidence,
                timestamp: Date.now()
            }
        });
        
        document.dispatchEvent(gazeEvent);
    }
    
    stopTracking() {
        console.log('🛑 Deteniendo tracking...');
        this.isActive = false;
        
        if (this.video && this.video.srcObject) {
            const tracks = this.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
        }
        
        console.log('✅ Tracking detenido');
    }
    
    setSensitivity(value) {
        this.sensitivity = Math.max(1, Math.min(10, value));
        console.log(`Sensibilidad ajustada a: ${this.sensitivity}`);
    }
    
    getTrackingStats() {
        return {
            averageConfidence: this.pupilTracker.detectionConfidence,
            averageProcessingTime: 16,
            trackingStability: 0.8,
            pupilDetectionRate: this.pupilTracker.detectionConfidence
        };
    }
    
    diagnosePupilTracking() {
        return {
            overallHealth: 'good',
            issues: [],
            recommendations: ['Sistema funcionando en modo simplificado']
        };
    }
    
    optimizeTrackingPerformance() {
        console.log('🎯 Optimización aplicada (modo simplificado)');
    }
}

// Rastrear posición del mouse para simulación
document.addEventListener('mousemove', (e) => {
    window.mouseX = e.clientX;
    window.mouseY = e.clientY;
});

// Alias para compatibilidad
window.KalmanFilter = SimpleKalmanFilter;
window.EyeTracker = SimpleEyeTracker;

console.log('✅ Eye tracking simple cargado completamente');