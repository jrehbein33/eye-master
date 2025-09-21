// Eye Tracking Core Engine

// Filtro Kalman para suavizado de movimiento ocular
class KalmanFilter {
    constructor() {
        this.x = { x: 0, y: 0 }; // Estado estimado
        this.P = { x: 1, y: 1 }; // Covarianza del error
        this.Q = { x: 0.1, y: 0.1 }; // Ruido del proceso
        this.R = { x: 1, y: 1 }; // Ruido de medición
    }
    
    update(measurement) {
        // Predicción
        const xPred = this.x;
        const PPred = {
            x: this.P.x + this.Q.x,
            y: this.P.y + this.Q.y
        };
        
        // Actualización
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
    }
}

class EyeTracker {
    constructor() {
        this.isActive = false;
        this.video = null;
        this.canvas = null;
        this.ctx = null;
        this.faceDetector = null;
        this.sensitivity = 5;
        this.calibrationPoints = [];
        this.currentGaze = { x: 0, y: 0 };
        this.smoothingFactor = 0.2; // Reducido para mayor responsividad
        this.previousGaze = { x: 0, y: 0 };
        this.gazeHistory = []; // Historial para mejor suavizado
        this.maxHistoryLength = 5;
        this.amplificationFactor = 2.5; // Factor de amplificación mejorado
        this.deadZone = 0.1; // Zona muerta para evitar micro-movimientos
        this.centerOffset = { x: 0, y: 0 }; // Offset para calibración automática
        
        // Mejoras para seguimiento de pupila
        this.pupilTracker = {
            lastKnownPosition: { x: 0, y: 0 },
            detectionConfidence: 0,
            velocityFilter: new KalmanFilter(),
            eyeRegionCache: null,
            adaptiveThreshold: 128,
            blinkDetection: {
                isBlinking: false,
                blinkStartTime: 0,
                consecutiveBlinkFrames: 0,
                eyeOpennesHistory: []
            },
            pupilDetectionParams: {
                minRadius: 8,
                maxRadius: 25,
                edgeThreshold: 50,
                contrastThreshold: 0.4,
                circularityThreshold: 0.7
            }
        };
        
        // Integración de Machine Learning
        this.mlEngine = new EyeTrackingML();
        this.useMLPrediction = true;
        this.rawEyePosition = { x: 0, y: 0 };
        this.lastUserAction = null;
        this.mlUpdateCounter = 0;
        
        this.initializeDetection();
    }

    async initializeDetection() {
        try {
            // Verificar si el navegador soporta face detection
            if ('FaceDetector' in window) {
                this.faceDetector = new FaceDetector({
                    fastMode: true,
                    maxDetectedFaces: 1
                });
            }
        } catch (error) {
            console.warn('Face Detection API no disponible, usando método alternativo');
        }
    }

    async startTracking() {
        try {
            // Solicitar acceso a la cámara
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                }
            });

            this.video = document.getElementById('videoElement');
            this.canvas = document.getElementById('canvasElement');
            this.ctx = this.canvas.getContext('2d');

            this.video.srcObject = stream;
            this.video.onloadedmetadata = () => {
                this.canvas.width = this.video.videoWidth;
                this.canvas.height = this.video.videoHeight;
                this.isActive = true;
                this.trackingLoop();
            };

            return true;
        } catch (error) {
            console.error('Error accediendo a la cámara:', error);
            throw new Error('No se pudo acceder a la cámara. Verifica los permisos.');
        }
    }

    stopTracking() {
        this.isActive = false;
        if (this.video && this.video.srcObject) {
            const tracks = this.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            this.video.srcObject = null;
        }
    }

    trackingLoop() {
        if (!this.isActive) return;

        this.processFrame();
        requestAnimationFrame(() => this.trackingLoop());
    }

    async processFrame() {
        if (!this.isActive || !this.video) return;
        
        const startTime = performance.now();
        
        // Capturar frame del video
        this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
        
        // Detectar características faciales y pupilas
        await this.detectFaceFeatures();
        
        // Detectar parpadeos
        const isBlinking = this.detectBlink();
        
        // Solo calcular posición si no está parpadeando
        if (!isBlinking) {
            this.calculateGazePosition();
            
            // Aplicar predicción ML si está habilitada
            if (this.useMLPrediction && this.mlEngine.getAdvancedStats().trainingDataPoints > 20) {
                const mlPrediction = this.mlEngine.predictOptimalCursorPosition(
                    this.rawEyePosition, 
                    this.currentGaze
                );
                
                if (mlPrediction.confidence > 0.5) {
                    // Mezclar predicción ML con cálculo tradicional
                    const blendFactor = mlPrediction.confidence * 0.7; // Máximo 70% ML
                    this.currentGaze.x = this.currentGaze.x * (1 - blendFactor) + mlPrediction.x * blendFactor;
                    this.currentGaze.y = this.currentGaze.y * (1 - blendFactor) + mlPrediction.y * blendFactor;
                }
            }
            
            // Aplicar suavizado
            this.smoothGazePosition();
            
            // Auto-calibración continua
            this.performAutoCalibration();
            
            // Recopilar datos para entrenamiento ML
            this.collectMLTrainingData();
            
            // Emitir evento de actualización
            this.emitGazeUpdate();
        }
        
        // Registrar tiempo de procesamiento
        const processingTime = performance.now() - startTime;
        this.updatePerformanceMetrics(processingTime);
        
        // Optimización automática cada 100 frames
        this.mlUpdateCounter++;
        if (this.mlUpdateCounter % 100 === 0) {
            this.optimizeTrackingPerformance();
        }
    }

    updatePerformanceMetrics(processingTime) {
        // Agregar métricas de rendimiento al historial
        const frameData = {
            timestamp: Date.now(),
            processingTime: processingTime,
            confidence: this.pupilTracker.detectionConfidence,
            x: this.currentGaze.x,
            y: this.currentGaze.y
        };
        
        this.gazeHistory.push(frameData);
        
        // Mantener solo los últimos frames
        if (this.gazeHistory.length > this.maxHistoryLength * 10) {
            this.gazeHistory = this.gazeHistory.slice(-this.maxHistoryLength * 5);
        }
    }

    async detectFaceFeatures() {
        try {
            if (this.faceDetector) {
                // Usar Face Detection API si está disponible
                const faces = await this.faceDetector.detect(this.canvas);
                if (faces.length > 0) {
                    this.processFaceDetection(faces[0]);
                }
            } else {
                // Método alternativo usando análisis de píxeles
                this.alternativeFaceDetection();
            }
        } catch (error) {
            console.warn('Error en detección facial:', error);
            this.alternativeFaceDetection();
        }
    }

    processFaceDetection(face) {
        const landmarks = face.landmarks || [];
        
        if (landmarks.length > 0) {
            // Buscar landmarks de ojos si están disponibles
            this.findEyeLandmarks(landmarks);
        } else {
            // Si no hay landmarks, usar detección de región de ojo mejorada
            this.detectEyeRegionAdvanced(face.boundingBox);
        }
    }

    findEyeLandmarks(landmarks) {
        // Buscar ojos en los landmarks (implementación simplificada)
        const eyeRegions = landmarks.filter(landmark => 
            landmark.type === 'eye' || landmark.locations
        );
        
        if (eyeRegions.length > 0) {
            const primaryEye = eyeRegions[0];
            this.detectPupilInRegion(primaryEye);
        }
    }

    detectEyeRegionAdvanced(boundingBox) {
        // Región estimada del ojo basada en proporciones faciales
        const eyeRegion = {
            x: boundingBox.x + boundingBox.width * 0.2,
            y: boundingBox.y + boundingBox.height * 0.3,
            width: boundingBox.width * 0.3,
            height: boundingBox.height * 0.2
        };
        
        this.detectPupilInRegion(eyeRegion);
    }

    detectPupilInRegion(eyeRegion) {
        // Extraer región del ojo del canvas
        const imageData = this.ctx.getImageData(
            eyeRegion.x, eyeRegion.y, 
            eyeRegion.width, eyeRegion.height
        );
        
        // Aplicar filtros de procesamiento de imagen
        const processedData = this.preprocessEyeImage(imageData);
        
        // Detectar pupila usando múltiples métodos
        const pupilCandidates = this.findPupilCandidates(processedData, eyeRegion);
        
        // Seleccionar la mejor candidata
        const bestPupil = this.selectBestPupilCandidate(pupilCandidates);
        
        if (bestPupil) {
            // Actualizar posición con filtrado Kalman
            this.updatePupilPosition(bestPupil, eyeRegion);
        }
    }

    preprocessEyeImage(imageData) {
        const pixels = imageData.data;
        const width = imageData.width;
        const height = imageData.height;
        
        // Convertir a escala de grises
        const grayData = new Uint8ClampedArray(width * height);
        
        for (let i = 0; i < pixels.length; i += 4) {
            const gray = Math.round(0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]);
            grayData[i / 4] = gray;
        }
        
        // Aplicar filtro Gaussiano para reducir ruido
        const filteredData = this.applyGaussianFilter(grayData, width, height);
        
        // Mejorar contraste
        const enhancedData = this.enhanceContrast(filteredData);
        
        // Umbralización adaptativa
        const binaryData = this.adaptiveThresholding(enhancedData, width, height);
        
        return {
            original: grayData,
            filtered: filteredData,
            enhanced: enhancedData,
            binary: binaryData,
            width: width,
            height: height
        };
    }

    applyGaussianFilter(data, width, height) {
        // Kernel Gaussiano 3x3
        const kernel = [
            1, 2, 1,
            2, 4, 2,
            1, 2, 1
        ];
        const kernelSum = 16;
        
        const filtered = new Uint8ClampedArray(data.length);
        
        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                let sum = 0;
                let kernelIndex = 0;
                
                for (let ky = -1; ky <= 1; ky++) {
                    for (let kx = -1; kx <= 1; kx++) {
                        const pixelIndex = (y + ky) * width + (x + kx);
                        sum += data[pixelIndex] * kernel[kernelIndex];
                        kernelIndex++;
                    }
                }
                
                filtered[y * width + x] = Math.min(255, Math.max(0, sum / kernelSum));
            }
        }
        
        return filtered;
    }

    enhanceContrast(data) {
        // CLAHE simplificado (Contrast Limited Adaptive Histogram Equalization)
        const enhanced = new Uint8ClampedArray(data.length);
        
        // Calcular histograma
        const histogram = new Array(256).fill(0);
        for (let i = 0; i < data.length; i++) {
            histogram[data[i]]++;
        }
        
        // Calcular función de transformación
        const cdf = new Array(256);
        cdf[0] = histogram[0];
        for (let i = 1; i < 256; i++) {
            cdf[i] = cdf[i - 1] + histogram[i];
        }
        
        const cdfMin = cdf.find(val => val > 0);
        const totalPixels = data.length;
        
        // Aplicar ecualización
        for (let i = 0; i < data.length; i++) {
            const originalValue = data[i];
            enhanced[i] = Math.round(((cdf[originalValue] - cdfMin) / (totalPixels - cdfMin)) * 255);
        }
        
        return enhanced;
    }

    adaptiveThresholding(data, width, height) {
        const binary = new Uint8ClampedArray(data.length);
        const windowSize = 15; // Tamaño de ventana para umbralización local
        const C = 10; // Constante sustraída de la media
        
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                // Calcular media local
                let sum = 0;
                let count = 0;
                
                const startY = Math.max(0, y - windowSize / 2);
                const endY = Math.min(height - 1, y + windowSize / 2);
                const startX = Math.max(0, x - windowSize / 2);
                const endX = Math.min(width - 1, x + windowSize / 2);
                
                for (let ly = startY; ly <= endY; ly++) {
                    for (let lx = startX; lx <= endX; lx++) {
                        sum += data[ly * width + lx];
                        count++;
                    }
                }
                
                const localMean = sum / count;
                const threshold = localMean - C;
                
                const currentPixel = data[y * width + x];
                binary[y * width + x] = currentPixel < threshold ? 0 : 255;
            }
        }
        
        return binary;
    }

    findPupilCandidates(processedData, eyeRegion) {
        const candidates = [];
        const { binary, width, height } = processedData;
        
        // Encontrar contornos en imagen binaria
        const contours = this.findContours(binary, width, height);
        
        contours.forEach(contour => {
            // Analizar cada contorno como posible pupila
            const analysis = this.analyzeContour(contour);
            
            if (this.isPupilCandidate(analysis)) {
                candidates.push({
                    contour: contour,
                    analysis: analysis,
                    globalPosition: {
                        x: eyeRegion.x + analysis.centroid.x,
                        y: eyeRegion.y + analysis.centroid.y
                    },
                    confidence: this.calculatePupilConfidence(analysis)
                });
            }
        });
        
        return candidates;
    }

    findContours(binary, width, height) {
        const contours = [];
        const visited = new Set();
        
        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                const index = y * width + x;
                
                if (binary[index] === 0 && !visited.has(index)) {
                    // Encontrar contorno usando flood fill
                    const contour = this.traceContour(binary, width, height, x, y, visited);
                    if (contour.length > 10) { // Filtrar contornos muy pequeños
                        contours.push(contour);
                    }
                }
            }
        }
        
        return contours;
    }

    traceContour(binary, width, height, startX, startY, visited) {
        const contour = [];
        const stack = [{ x: startX, y: startY }];
        
        while (stack.length > 0) {
            const { x, y } = stack.pop();
            const index = y * width + x;
            
            if (visited.has(index) || x < 0 || x >= width || y < 0 || y >= height) {
                continue;
            }
            
            if (binary[index] !== 0) {
                continue;
            }
            
            visited.add(index);
            contour.push({ x, y });
            
            // Añadir vecinos 8-conectados
            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    if (dx === 0 && dy === 0) continue;
                    stack.push({ x: x + dx, y: y + dy });
                }
            }
        }
        
        return contour;
    }

    analyzeContour(contour) {
        // Calcular propiedades geométricas del contorno
        let sumX = 0, sumY = 0;
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;
        
        contour.forEach(point => {
            sumX += point.x;
            sumY += point.y;
            minX = Math.min(minX, point.x);
            maxX = Math.max(maxX, point.x);
            minY = Math.min(minY, point.y);
            maxY = Math.max(maxY, point.y);
        });
        
        const centroid = {
            x: sumX / contour.length,
            y: sumY / contour.length
        };
        
        const width = maxX - minX;
        const height = maxY - minY;
        const area = contour.length;
        const aspectRatio = width / height;
        
        // Calcular circularidad
        const perimeter = contour.length;
        const circularity = (4 * Math.PI * area) / (perimeter * perimeter);
        
        // Calcular radio promedio
        let sumDistance = 0;
        contour.forEach(point => {
            const dx = point.x - centroid.x;
            const dy = point.y - centroid.y;
            sumDistance += Math.sqrt(dx * dx + dy * dy);
        });
        const avgRadius = sumDistance / contour.length;
        
        return {
            centroid,
            width,
            height,
            area,
            aspectRatio,
            circularity,
            avgRadius,
            boundingBox: { minX, maxX, minY, maxY }
        };
    }

    isPupilCandidate(analysis) {
        const params = this.pupilTracker.pupilDetectionParams;
        
        return (
            analysis.avgRadius >= params.minRadius &&
            analysis.avgRadius <= params.maxRadius &&
            analysis.aspectRatio > 0.7 && analysis.aspectRatio < 1.3 && // Aproximadamente circular
            analysis.circularity > params.circularityThreshold &&
            analysis.area > 50 && analysis.area < 2000 // Tamaño razonable
        );
    }

    calculatePupilConfidence(analysis) {
        let confidence = 0;
        
        // Factor de circularidad (las pupilas son circulares)
        confidence += analysis.circularity * 0.4;
        
        // Factor de aspecto (las pupilas son redondas)
        const aspectScore = 1 - Math.abs(analysis.aspectRatio - 1);
        confidence += aspectScore * 0.3;
        
        // Factor de tamaño (pupilas tienen tamaño típico)
        const idealRadius = 15; // Radio ideal en píxeles
        const sizeScore = 1 - Math.abs(analysis.avgRadius - idealRadius) / idealRadius;
        confidence += Math.max(0, sizeScore) * 0.3;
        
        return Math.min(1, confidence);
    }

    selectBestPupilCandidate(candidates) {
        if (candidates.length === 0) return null;
        
        // Filtrar por confianza mínima
        const validCandidates = candidates.filter(c => c.confidence > 0.5);
        
        if (validCandidates.length === 0) return null;
        
        // Si hay posición previa conocida, priorizar cercanía
        if (this.pupilTracker.lastKnownPosition.x !== 0) {
            validCandidates.forEach(candidate => {
                const dx = candidate.globalPosition.x - this.pupilTracker.lastKnownPosition.x;
                const dy = candidate.globalPosition.y - this.pupilTracker.lastKnownPosition.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                // Boost de confianza para candidatos cercanos
                if (distance < 50) {
                    candidate.confidence *= 1.2;
                }
            });
        }
        
        // Seleccionar candidato con mayor confianza
        return validCandidates.reduce((best, current) => 
            current.confidence > best.confidence ? current : best
        );
    }

    updatePupilPosition(pupilCandidate, eyeRegion) {
        const newPosition = pupilCandidate.globalPosition;
        
        // Aplicar filtro Kalman para suavizar movimiento
        const filteredPosition = this.pupilTracker.velocityFilter.update({
            x: newPosition.x,
            y: newPosition.y
        });
        
        // Actualizar posición de seguimiento
        this.pupilTracker.lastKnownPosition = filteredPosition;
        this.pupilTracker.detectionConfidence = pupilCandidate.confidence;
        
        // Convertir a coordenadas de pantalla
        this.rawEyePosition = this.convertToScreenCoordinates(filteredPosition);
        this.currentGaze = { ...this.rawEyePosition };
        
        console.log(`Pupila detectada: (${filteredPosition.x.toFixed(1)}, ${filteredPosition.y.toFixed(1)}) confianza: ${pupilCandidate.confidence.toFixed(2)}`);
    }

    estimateEyePosition(eye, boundingBox) {
        // Estimación mejorada basada en proporciones faciales
        const faceWidth = boundingBox.width;
        const faceHeight = boundingBox.height;
        
        // Posiciones más precisas de los ojos
        const eyeY = boundingBox.top + faceHeight * 0.35; // Ajustado para mejor precisión
        let eyeX;
        
        if (eye === 'left') {
            eyeX = boundingBox.left + faceWidth * 0.25; // Más hacia el centro
        } else {
            eyeX = boundingBox.left + faceWidth * 0.75; // Más hacia el centro
        }
        
        return { x: eyeX, y: eyeY };
    }

    alternativeFaceDetection() {
        // Método simplificado usando análisis de color de piel y movimiento
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        const pixels = imageData.data;
        
        // Buscar regiones con tonos de piel
        const skinRegions = this.detectSkinRegions(pixels, this.canvas.width, this.canvas.height);
        
        if (skinRegions.length > 0) {
            // Usar la región más grande como cara
            const mainRegion = skinRegions.reduce((prev, current) => 
                (prev.area > current.area) ? prev : current
            );
            
            // Estimar posición de ojos basada en la región facial
            const estimatedGaze = {
                x: mainRegion.centerX,
                y: mainRegion.centerY - mainRegion.height * 0.1 // Ligeramente arriba del centro
            };
            
            // Almacenar posición raw para ML
            this.rawEyePosition = this.convertToScreenCoordinates(estimatedGaze);
            this.currentGaze = { ...this.rawEyePosition };
        }
    }

    detectSkinRegions(pixels, width, height) {
        const regions = [];
        const visited = new Set();
        
        for (let y = 0; y < height; y += 4) { // Saltar píxeles para eficiencia
            for (let x = 0; x < width; x += 4) {
                const index = (y * width + x) * 4;
                const key = `${x},${y}`;
                
                if (visited.has(key)) continue;
                
                const r = pixels[index];
                const g = pixels[index + 1];
                const b = pixels[index + 2];
                
                if (this.isSkinColor(r, g, b)) {
                    const region = this.floodFillRegion(pixels, width, height, x, y, visited);
                    if (region.area > 100) { // Filtrar regiones muy pequeñas
                        regions.push(region);
                    }
                }
            }
        }
        
        return regions;
    }

    isSkinColor(r, g, b) {
        // Algoritmo simple de detección de color de piel
        return (r > 95 && g > 40 && b > 20) &&
               (Math.max(r, g, b) - Math.min(r, g, b) > 15) &&
               (Math.abs(r - g) > 15) &&
               (r > g && r > b);
    }

    floodFillRegion(pixels, width, height, startX, startY, visited) {
        const region = {
            minX: startX, maxX: startX,
            minY: startY, maxY: startY,
            area: 0,
            centerX: 0, centerY: 0
        };
        
        const stack = [{ x: startX, y: startY }];
        let totalX = 0, totalY = 0;
        
        while (stack.length > 0) {
            const { x, y } = stack.pop();
            const key = `${x},${y}`;
            
            if (visited.has(key) || x < 0 || x >= width || y < 0 || y >= height) continue;
            
            const index = (y * width + x) * 4;
            const r = pixels[index];
            const g = pixels[index + 1];
            const b = pixels[index + 2];
            
            if (!this.isSkinColor(r, g, b)) continue;
            
            visited.add(key);
            region.area++;
            totalX += x;
            totalY += y;
            
            region.minX = Math.min(region.minX, x);
            region.maxX = Math.max(region.maxX, x);
            region.minY = Math.min(region.minY, y);
            region.maxY = Math.max(region.maxY, y);
            
            // Añadir píxeles vecinos (muestreo reducido)
            if (region.area < 1000) { // Limitar crecimiento para eficiencia
                stack.push({ x: x + 2, y });
                stack.push({ x: x - 2, y });
                stack.push({ x, y: y + 2 });
                stack.push({ x, y: y - 2 });
            }
        }
        
        region.centerX = totalX / region.area;
        region.centerY = totalY / region.area;
        region.width = region.maxX - region.minX;
        region.height = region.maxY - region.minY;
        
        return region;
    }

    calculateGazePosition() {
        // Algoritmo mejorado de cálculo de mirada
        
        // 1. Aplicar amplificación basada en sensibilidad
        const sensitivityMultiplier = (this.sensitivity / 5) * this.amplificationFactor;
        
        // 2. Calcular desplazamiento desde el centro
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        
        let deltaX = (this.currentGaze.x - centerX) * sensitivityMultiplier;
        let deltaY = (this.currentGaze.y - centerY) * sensitivityMultiplier;
        
        // 3. Aplicar zona muerta para reducir temblores
        if (Math.abs(deltaX) < this.deadZone * window.innerWidth) deltaX = 0;
        if (Math.abs(deltaY) < this.deadZone * window.innerHeight) deltaY = 0;
        
        // 4. Aplicar offset de calibración
        deltaX += this.centerOffset.x;
        deltaY += this.centerOffset.y;
        
        // 5. Calcular nueva posición
        this.currentGaze.x = centerX + deltaX;
        this.currentGaze.y = centerY + deltaY;
        
        // 6. Limitar a los bordes de la pantalla con margen
        const margin = 20;
        this.currentGaze.x = Math.max(margin, Math.min(window.innerWidth - margin, this.currentGaze.x));
        this.currentGaze.y = Math.max(margin, Math.min(window.innerHeight - margin, this.currentGaze.y));
    }

    convertToScreenCoordinates(canvasPos) {
        const scaleX = window.innerWidth / this.canvas.width;
        const scaleY = window.innerHeight / this.canvas.height;
        
        return {
            x: canvasPos.x * scaleX,
            y: canvasPos.y * scaleY
        };
    }

    smoothGazePosition() {
        // Añadir posición actual al historial
        this.gazeHistory.push({ ...this.currentGaze });
        if (this.gazeHistory.length > this.maxHistoryLength) {
            this.gazeHistory.shift();
        }
        
        // Aplicar suavizado adaptativo
        if (this.gazeHistory.length >= 3) {
            // Calcular promedio ponderado con más peso a posiciones recientes
            let weightedX = 0, weightedY = 0, totalWeight = 0;
            
            for (let i = 0; i < this.gazeHistory.length; i++) {
                const weight = (i + 1) / this.gazeHistory.length; // Peso creciente
                weightedX += this.gazeHistory[i].x * weight;
                weightedY += this.gazeHistory[i].y * weight;
                totalWeight += weight;
            }
            
            this.currentGaze.x = weightedX / totalWeight;
            this.currentGaze.y = weightedY / totalWeight;
        }
        
        // Suavizado exponencial adicional
        this.currentGaze.x = this.previousGaze.x * (1 - this.smoothingFactor) + 
                             this.currentGaze.x * this.smoothingFactor;
        this.currentGaze.y = this.previousGaze.y * (1 - this.smoothingFactor) + 
                             this.currentGaze.y * this.smoothingFactor;
        
        this.previousGaze = { ...this.currentGaze };
    }

    emitGazeUpdate() {
        const event = new CustomEvent('gazeUpdate', {
            detail: {
                x: this.currentGaze.x,
                y: this.currentGaze.y,
                timestamp: Date.now()
            }
        });
        
        document.dispatchEvent(event);
    }

    setSensitivity(value) {
        this.sensitivity = Math.max(1, Math.min(10, value));
        
        // Ajustar parámetros de detección de pupila según sensibilidad
        const params = this.pupilTracker.pupilDetectionParams;
        
        if (this.sensitivity > 7) {
            // Alta sensibilidad: detectar pupilas más pequeñas
            params.minRadius = 6;
            params.contrastThreshold = 0.3;
            params.circularityThreshold = 0.6;
        } else if (this.sensitivity < 4) {
            // Baja sensibilidad: solo pupilas muy claras
            params.minRadius = 10;
            params.contrastThreshold = 0.5;
            params.circularityThreshold = 0.8;
        } else {
            // Sensibilidad media: valores por defecto
            params.minRadius = 8;
            params.contrastThreshold = 0.4;
            params.circularityThreshold = 0.7;
        }
        
        console.log(`Sensibilidad actualizada: ${this.sensitivity}`);
    }

    // Método mejorado para detectar parpadeos
    detectBlink() {
        const blinkDetection = this.pupilTracker.blinkDetection;
        
        // Calcular apertura del ojo basada en detección de pupila
        const eyeOpenness = this.pupilTracker.detectionConfidence;
        
        blinkDetection.eyeOpennesHistory.push(eyeOpenness);
        
        // Mantener solo los últimos 10 frames
        if (blinkDetection.eyeOpennesHistory.length > 10) {
            blinkDetection.eyeOpennesHistory.shift();
        }
        
        // Detectar parpadeo por cambio rápido en apertura
        if (blinkDetection.eyeOpennesHistory.length >= 5) {
            const recent = blinkDetection.eyeOpennesHistory.slice(-3);
            const avgRecent = recent.reduce((sum, val) => sum + val, 0) / recent.length;
            
            const isCurrentlyBlinking = avgRecent < 0.3;
            
            if (isCurrentlyBlinking && !blinkDetection.isBlinking) {
                // Inicio de parpadeo
                blinkDetection.isBlinking = true;
                blinkDetection.blinkStartTime = Date.now();
                blinkDetection.consecutiveBlinkFrames = 1;
                
                console.log('Parpadeo detectado - inicio');
                
            } else if (isCurrentlyBlinking && blinkDetection.isBlinking) {
                // Continuación de parpadeo
                blinkDetection.consecutiveBlinkFrames++;
                
            } else if (!isCurrentlyBlinking && blinkDetection.isBlinking) {
                // Fin de parpadeo
                const blinkDuration = Date.now() - blinkDetection.blinkStartTime;
                
                if (blinkDuration > 100 && blinkDuration < 1000) {
                    // Parpadeo válido
                    this.handleBlinkAction();
                }
                
                blinkDetection.isBlinking = false;
                blinkDetection.consecutiveBlinkFrames = 0;
                
                console.log(`Parpadeo detectado - fin (${blinkDuration}ms)`);
            }
        }
        
        return blinkDetection.isBlinking;
    }

    handleBlinkAction() {
        // Emitir evento de parpadeo para clicks
        const blinkEvent = new CustomEvent('eyeBlink', {
            detail: {
                position: this.currentGaze,
                timestamp: Date.now(),
                confidence: this.pupilTracker.detectionConfidence
            }
        });
        
        document.dispatchEvent(blinkEvent);
        console.log('Evento de parpadeo emitido');
    }

    // Método para optimizar rendimiento de tracking
    optimizeTrackingPerformance() {
        const stats = this.getTrackingStats();
        
        // Ajustar calidad de procesamiento según rendimiento
        if (stats.averageProcessingTime > 50) {
            // Reducir calidad para mejorar rendimiento
            this.pupilTracker.pupilDetectionParams.edgeThreshold += 10;
            console.log('Reduciendo calidad de detección para mejorar rendimiento');
        } else if (stats.averageProcessingTime < 20 && stats.averageConfidence > 0.8) {
            // Aumentar calidad si hay margen de rendimiento
            this.pupilTracker.pupilDetectionParams.edgeThreshold = Math.max(30, 
                this.pupilTracker.pupilDetectionParams.edgeThreshold - 5);
            console.log('Aumentando calidad de detección');
        }
    }

    getTrackingStats() {
        const recentHistory = this.gazeHistory.slice(-30); // Últimos 30 frames
        
        let totalConfidence = 0;
        let totalProcessingTime = 0;
        
        recentHistory.forEach(frame => {
            totalConfidence += frame.confidence || 0;
            totalProcessingTime += frame.processingTime || 16; // 60fps default
        });
        
        return {
            averageConfidence: totalConfidence / recentHistory.length,
            averageProcessingTime: totalProcessingTime / recentHistory.length,
            trackingStability: this.calculateTrackingStability(recentHistory),
            pupilDetectionRate: this.pupilTracker.detectionConfidence
        };
    }

    calculateTrackingStability(history) {
        if (history.length < 2) return 0;
        
        let totalVariation = 0;
        
        for (let i = 1; i < history.length; i++) {
            const dx = history[i].x - history[i-1].x;
            const dy = history[i].y - history[i-1].y;
            const variation = Math.sqrt(dx * dx + dy * dy);
            totalVariation += variation;
        }
        
        const averageVariation = totalVariation / (history.length - 1);
        
        // Convertir a score de estabilidad (menor variación = mayor estabilidad)
        return Math.max(0, 1 - (averageVariation / 100));
    }

    // Método para diagnosticar problemas de tracking
    diagnosePupilTracking() {
        const diagnosis = {
            overallHealth: 'good',
            issues: [],
            recommendations: []
        };
        
        const stats = this.getTrackingStats();
        
        // Verificar confianza de detección
        if (stats.averageConfidence < 0.5) {
            diagnosis.issues.push('Baja confianza en detección de pupila');
            diagnosis.recommendations.push('Mejorar iluminación o ajustar posición de cámara');
            diagnosis.overallHealth = 'poor';
        }
        
        // Verificar estabilidad
        if (stats.trackingStability < 0.6) {
            diagnosis.issues.push('Tracking inestable');
            diagnosis.recommendations.push('Reducir movimientos de cabeza o calibrar nuevamente');
            diagnosis.overallHealth = diagnosis.overallHealth === 'poor' ? 'poor' : 'fair';
        }
        
        // Verificar rendimiento
        if (stats.averageProcessingTime > 40) {
            diagnosis.issues.push('Procesamiento lento');
            diagnosis.recommendations.push('Cerrar otras aplicaciones o reducir calidad de detección');
        }
        
        // Verificar detección de parpadeo
        const blinkRate = this.pupilTracker.blinkDetection.eyeOpennesHistory.length > 0 ? 
            this.pupilTracker.blinkDetection.eyeOpennesHistory.filter(x => x < 0.3).length / 
            this.pupilTracker.blinkDetection.eyeOpennesHistory.length : 0;
        
        if (blinkRate > 0.5) {
            diagnosis.issues.push('Demasiados parpadeos detectados');
            diagnosis.recommendations.push('Verificar iluminación y posición de ojos');
        }
        
        console.log('Diagnóstico de pupil tracking:', diagnosis);
        return diagnosis;
    }

    // Método para calibración (a implementar en futuras versiones)
    async calibrate(points = 9) {
        console.log('Calibración iniciada con', points, 'puntos');
        // Implementar rutina de calibración
        return true;
    }

    // Auto-calibración continua basada en patrones de mirada
    performAutoCalibration() {
        if (this.gazeHistory.length < this.maxHistoryLength) return;
        
        // Detectar si el usuario está mirando consistentemente hacia una dirección
        const recentGazes = this.gazeHistory.slice(-3);
        const avgX = recentGazes.reduce((sum, gaze) => sum + gaze.x, 0) / recentGazes.length;
        const avgY = recentGazes.reduce((sum, gaze) => sum + gaze.y, 0) / recentGazes.length;
        
        // Ajustar offset gradualmente hacia el centro
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        
        const offsetAdjustment = 0.005; // Factor de ajuste gradual
        this.centerOffset.x += (centerX - avgX) * offsetAdjustment;
        this.centerOffset.y += (centerY - avgY) * offsetAdjustment;
        
        // Limitar el offset máximo
        const maxOffset = 100;
        this.centerOffset.x = Math.max(-maxOffset, Math.min(maxOffset, this.centerOffset.x));
        this.centerOffset.y = Math.max(-maxOffset, Math.min(maxOffset, this.centerOffset.y));
    }

    // Recopilar datos para entrenamiento ML
    collectMLTrainingData() {
        this.mlUpdateCounter++;
        
        // Recopilar datos cada 2 frames para mayor precisión
        if (this.mlUpdateCounter % 2 === 0) {
            const targetPosition = this.currentGaze;
            const actualPosition = this.previousGaze;
            
            // Contexto adicional para ML avanzado
            const contextData = {
                screenResolution: { width: window.innerWidth, height: window.innerHeight },
                mousePresent: false, // En eye tracking puro
                calibrationState: this.getCalibrationQuality(),
                environmentNoise: this.estimateEnvironmentalNoise()
            };
            
            this.mlEngine.collectAdvancedTrainingData(
                this.rawEyePosition,
                targetPosition,
                actualPosition,
                this.lastUserAction,
                contextData
            );
            
            this.lastUserAction = null;
        }
    }

    getCalibrationQuality() {
        // Estimar calidad de calibración basada en consistencia
        if (this.gazeHistory.length < 5) return 0.5;
        
        const recent = this.gazeHistory.slice(-5);
        const centerX = recent.reduce((sum, gaze) => sum + gaze.x, 0) / recent.length;
        const centerY = recent.reduce((sum, gaze) => sum + gaze.y, 0) / recent.length;
        
        let totalDeviation = 0;
        recent.forEach(gaze => {
            totalDeviation += Math.sqrt(
                Math.pow(gaze.x - centerX, 2) + 
                Math.pow(gaze.y - centerY, 2)
            );
        });
        
        const avgDeviation = totalDeviation / recent.length;
        return Math.max(0, 1 - (avgDeviation / 100)); // Normalizar
    }

    estimateEnvironmentalNoise() {
        // Estimar ruido ambiental basado en estabilidad de detección
        if (this.gazeHistory.length < 10) return 0.5;
        
        const recent = this.gazeHistory.slice(-10);
        let frameToFrameChanges = 0;
        
        for (let i = 1; i < recent.length; i++) {
            const change = Math.sqrt(
                Math.pow(recent[i].x - recent[i-1].x, 2) + 
                Math.pow(recent[i].y - recent[i-1].y, 2)
            );
            frameToFrameChanges += change;
        }
        
        const avgChange = frameToFrameChanges / (recent.length - 1);
        return Math.min(1, avgChange / 50); // Normalizar
    }

    // Registrar acción del usuario para ML
    recordUserAction(action, targetElement = null) {
        this.lastUserAction = {
            type: action,
            target: targetElement ? targetElement.tagName : null,
            timestamp: Date.now(),
            position: { ...this.currentGaze }
        };
    }

    // Obtener recomendaciones ML
    getMLRecommendations() {
        return this.mlEngine.getAdaptiveRecommendations();
    }

    // Obtener estadísticas ML
    getMLStats() {
        return this.mlEngine.getStats();
    }

    // Guardar datos de entrenamiento
    saveMLData() {
        this.mlEngine.saveTrainingData();
    }

    // Reset del modelo ML
    resetMLModel() {
        this.mlEngine.reset();
    }

    // Alternar uso de ML
    toggleMLPrediction(enabled) {
        this.useMLPrediction = enabled;
        console.log(`ML Prediction ${enabled ? 'enabled' : 'disabled'}`);
    }
}

// Detector de parpadeo
class BlinkDetector {
    constructor() {
        this.isEnabled = false;
        this.blinkThreshold = 0.25;
        this.consecutiveFrames = 3;
        this.frameCounter = 0;
        this.lastBlinkTime = 0;
        this.blinkCooldown = 500; // ms
    }

    enable() {
        this.isEnabled = true;
    }

    disable() {
        this.isEnabled = false;
    }

    processBlink(eyeAspectRatio) {
        if (!this.isEnabled) return false;

        const currentTime = Date.now();
        
        if (eyeAspectRatio < this.blinkThreshold) {
            this.frameCounter++;
        } else {
            if (this.frameCounter >= this.consecutiveFrames) {
                // Parpadeo detectado
                if (currentTime - this.lastBlinkTime > this.blinkCooldown) {
                    this.lastBlinkTime = currentTime;
                    this.frameCounter = 0;
                    return true;
                }
            }
            this.frameCounter = 0;
        }

        return false;
    }
}

// Exportar clases para uso en app.js
window.EyeTracker = EyeTracker;
window.BlinkDetector = BlinkDetector;