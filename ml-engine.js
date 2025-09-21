// Machine Learning Engine para Eye Tracking - Versión Avanzada
class EyeTrackingML {
    constructor() {
        this.trainingData = [];
        this.neuralNetwork = null;
        this.isTraining = false;
        this.modelAccuracy = 0;
        this.calibrationPoints = [];
        this.userBehaviorModel = {
            gazePersistence: 0.5,
            preferredSensitivity: 5,
            clickingPatterns: [],
            eyeMovementStyle: 'normal',
            dominantEye: 'unknown',
            reactionTime: 0,
            precisionScore: 0
        };
        
        // Modelos especializados
        this.models = {
            gaze: { weights: [], biases: [], accuracy: 0 },
            click: { weights: [], biases: [], accuracy: 0 },
            fatigue: { weights: [], biases: [], accuracy: 0 }
        };
        
        // Parámetros avanzados
        this.hyperParameters = {
            learningRate: 0.01,
            momentum: 0.9,
            dropout: 0.2,
            batchSize: 32,
            epochs: 10,
            validationSplit: 0.2
        };
        
        // Sistema de validación cruzada
        this.validationData = [];
        this.crossValidationScores = [];
        
        // Detección de anomalías
        this.anomalyThreshold = 2.0;
        this.baselinePerformance = null;
        
        this.initializeAdvancedML();
    }

    initializeAdvancedML() {
        // Inicializar múltiples redes neuronales especializadas
        this.initializeGazePredictor();
        this.initializeClickPredictor();
        this.initializeFatigueDetector();
        
        // Configurar sistema de ensemble
        this.ensembleWeights = [0.4, 0.3, 0.3]; // Pesos para cada modelo
        
        // Inicializar sistema de reinforcement learning
        this.qTable = new Map();
        this.epsilon = 0.1; // Exploration rate
        this.alpha = 0.1; // Learning rate RL
        this.gamma = 0.9; // Discount factor
        
        // Cargar datos previos
        this.loadAdvancedTrainingData();
        
        // Inicializar baseline
        this.establishBaseline();
        
        console.log('Advanced ML Engine initialized');
    }

    initializeGazePredictor() {
        // Red neuronal para predicción de mirada (3 capas)
        this.models.gaze = {
            inputLayer: 15, // Más características
            hiddenLayer1: 32,
            hiddenLayer2: 16,
            outputLayer: 2,
            weights1: this.generateAdvancedWeights(15, 32),
            weights2: this.generateAdvancedWeights(32, 16),
            weights3: this.generateAdvancedWeights(16, 2),
            biases1: new Array(32).fill(0),
            biases2: new Array(16).fill(0),
            biases3: new Array(2).fill(0),
            accuracy: 0,
            epoch: 0
        };
    }

    initializeClickPredictor() {
        // Red para predicción de intención de click
        this.models.click = {
            inputLayer: 12,
            hiddenLayer: 20,
            outputLayer: 1, // Probabilidad de click
            weights1: this.generateAdvancedWeights(12, 20),
            weights2: this.generateAdvancedWeights(20, 1),
            biases1: new Array(20).fill(0),
            biases2: new Array(1).fill(0),
            accuracy: 0,
            epoch: 0
        };
    }

    initializeFatigueDetector() {
        // Red para detección de fatiga
        this.models.fatigue = {
            inputLayer: 8,
            hiddenLayer: 12,
            outputLayer: 3, // fresh, moderate, tired
            weights1: this.generateAdvancedWeights(8, 12),
            weights2: this.generateAdvancedWeights(12, 3),
            biases1: new Array(12).fill(0),
            biases2: new Array(3).fill(0),
            accuracy: 0,
            epoch: 0
        };
    }

    generateAdvancedWeights(inputs, outputs) {
        // Inicialización Xavier/Glorot
        const limit = Math.sqrt(6 / (inputs + outputs));
        const weights = [];
        for (let i = 0; i < inputs; i++) {
            weights[i] = [];
            for (let j = 0; j < outputs; j++) {
                weights[i][j] = (Math.random() * 2 - 1) * limit;
            }
        }
        return weights;
    }

    // Recopilar datos de entrenamiento avanzado
    collectAdvancedTrainingData(rawEyePosition, targetPosition, actualCursorPosition, userAction = null, contextData = {}) {
        const dataPoint = {
            timestamp: Date.now(),
            rawEye: { ...rawEyePosition },
            target: { ...targetPosition },
            actual: { ...actualCursorPosition },
            userAction: userAction,
            accuracy: this.calculateAccuracy(targetPosition, actualCursorPosition),
            environmentalFactors: this.captureAdvancedEnvironmentalFactors(),
            contextData: contextData,
            
            // Nuevas métricas
            velocity: this.calculateVelocity(actualCursorPosition),
            acceleration: this.calculateAcceleration(actualCursorPosition),
            jitter: this.calculateJitter(),
            confidence: this.calculateConfidence(rawEyePosition, actualCursorPosition),
            eyeStrain: this.estimateEyeStrain(),
            sessionTime: this.getSessionTime()
        };
        
        this.trainingData.push(dataPoint);
        
        // Mantener balance de datos
        this.balanceTrainingData();
        
        // Detección de anomalías
        if (this.isAnomalousData(dataPoint)) {
            console.warn('Anomalous data detected, excluding from training');
            return;
        }
        
        // Auto-entrenamiento adaptativo
        if (this.shouldTriggerTraining()) {
            this.performAdvancedTraining();
        }
    }

    calculateVelocity(currentPosition) {
        if (this.trainingData.length < 2) return 0;
        
        const prev = this.trainingData[this.trainingData.length - 1].actual;
        const timeDiff = Date.now() - this.trainingData[this.trainingData.length - 1].timestamp;
        
        if (timeDiff === 0) return 0;
        
        const distance = Math.sqrt(
            Math.pow(currentPosition.x - prev.x, 2) + 
            Math.pow(currentPosition.y - prev.y, 2)
        );
        
        return distance / timeDiff; // pixels per ms
    }

    calculateAcceleration(currentPosition) {
        if (this.trainingData.length < 3) return 0;
        
        const velocities = this.trainingData.slice(-2).map(data => data.velocity || 0);
        const currentVelocity = this.calculateVelocity(currentPosition);
        
        return currentVelocity - velocities[velocities.length - 1];
    }

    calculateJitter() {
        if (this.trainingData.length < 5) return 0;
        
        const recent = this.trainingData.slice(-5);
        const positions = recent.map(data => data.actual);
        
        let totalDeviation = 0;
        const centerX = positions.reduce((sum, pos) => sum + pos.x, 0) / positions.length;
        const centerY = positions.reduce((sum, pos) => sum + pos.y, 0) / positions.length;
        
        positions.forEach(pos => {
            totalDeviation += Math.sqrt(
                Math.pow(pos.x - centerX, 2) + 
                Math.pow(pos.y - centerY, 2)
            );
        });
        
        return totalDeviation / positions.length;
    }

    calculateConfidence(rawEye, actualCursor) {
        // Confianza basada en consistencia entre posición de ojo y cursor
        const expectedDistance = 50; // Distancia esperada máxima
        const actualDistance = Math.sqrt(
            Math.pow(rawEye.x - actualCursor.x, 2) + 
            Math.pow(rawEye.y - actualCursor.y, 2)
        );
        
        return Math.max(0, 1 - (actualDistance / expectedDistance));
    }

    estimateEyeStrain() {
        if (this.trainingData.length < 20) return 0;
        
        const recent = this.trainingData.slice(-20);
        const avgJitter = recent.reduce((sum, data) => sum + (data.jitter || 0), 0) / recent.length;
        const avgAccuracy = recent.reduce((sum, data) => sum + data.accuracy, 0) / recent.length;
        
        // Mayor jitter y menor precisión indican fatiga
        return Math.min(1, avgJitter / 20 + (1 - avgAccuracy));
    }

    getSessionTime() {
        if (this.trainingData.length === 0) return 0;
        return Date.now() - this.trainingData[0].timestamp;
    }

    calculateAccuracy(target, actual) {
        const distance = Math.sqrt(
            Math.pow(target.x - actual.x, 2) + 
            Math.pow(target.y - actual.y, 2)
        );
        const maxDistance = Math.sqrt(Math.pow(window.innerWidth, 2) + Math.pow(window.innerHeight, 2));
        return Math.max(0, 1 - (distance / maxDistance));
    }

    captureEnvironmentalFactors() {
        return {
            screenResolution: { width: window.innerWidth, height: window.innerHeight },
            timestamp: new Date().getHours(), // Hora del día
            lightingCondition: this.estimateLightingCondition(),
            userFatigue: this.estimateUserFatigue()
        };
    }

    estimateLightingCondition() {
        // Estimación simple basada en la hora del día
        const hour = new Date().getHours();
        if (hour >= 6 && hour <= 18) return 'daylight';
        if (hour >= 19 && hour <= 22) return 'evening';
        return 'night';
    }

    estimateUserFatigue() {
        // Análisis de consistencia en los últimos movimientos
        if (this.trainingData.length < 10) return 'fresh';
        
        const recent = this.trainingData.slice(-10);
        const avgAccuracy = recent.reduce((sum, data) => sum + data.accuracy, 0) / recent.length;
        
        if (avgAccuracy > 0.8) return 'fresh';
        if (avgAccuracy > 0.6) return 'moderate';
        return 'tired';
    }

    // Entrenamiento avanzado con múltiples modelos
    performAdvancedTraining() {
        if (this.trainingData.length < 50) return;
        
        this.isTraining = true;
        console.log('Starting advanced ML training...');
        
        // Dividir datos en entrenamiento y validación
        const shuffled = this.shuffleArray([...this.trainingData]);
        const splitIndex = Math.floor(shuffled.length * (1 - this.hyperParameters.validationSplit));
        const trainData = shuffled.slice(0, splitIndex);
        const validData = shuffled.slice(splitIndex);
        
        // Entrenar cada modelo especializado
        this.trainGazePredictor(trainData, validData);
        this.trainClickPredictor(trainData, validData);
        this.trainFatigueDetector(trainData, validData);
        
        // Entrenar ensemble
        this.trainEnsemble(validData);
        
        // Validación cruzada
        this.performCrossValidation();
        
        // Actualizar hiperparámetros adaptativamente
        this.adaptHyperParameters();
        
        this.updateModelAccuracy();
        this.isTraining = false;
        
        console.log('Advanced training completed');
        this.logTrainingResults();
    }

    trainGazePredictor(trainData, validData) {
        const model = this.models.gaze;
        
        for (let epoch = 0; epoch < this.hyperParameters.epochs; epoch++) {
            const batches = this.createBatches(trainData, this.hyperParameters.batchSize);
            
            for (const batch of batches) {
                const inputs = batch.map(data => this.preprocessGazeInput(data));
                const targets = batch.map(data => [
                    data.target.x / window.innerWidth,
                    data.target.y / window.innerHeight
                ]);
                
                this.trainBatch(model, inputs, targets, 'gaze');
            }
        }
        
        // Validar modelo
        model.accuracy = this.validateModel(model, validData, 'gaze');
        model.epoch++;
    }

    trainClickPredictor(trainData, validData) {
        const model = this.models.click;
        const clickData = trainData.filter(data => data.userAction && data.userAction.type);
        
        if (clickData.length < 20) return; // Insuficientes datos de click
        
        for (let epoch = 0; epoch < this.hyperParameters.epochs; epoch++) {
            const batches = this.createBatches(clickData, this.hyperParameters.batchSize);
            
            for (const batch of batches) {
                const inputs = batch.map(data => this.preprocessClickInput(data));
                const targets = batch.map(data => [
                    data.userAction.type.includes('click') ? 1 : 0
                ]);
                
                this.trainBatch(model, inputs, targets, 'click');
            }
        }
        
        model.accuracy = this.validateModel(model, validData, 'click');
        model.epoch++;
    }

    trainFatigueDetector(trainData, validData) {
        const model = this.models.fatigue;
        
        for (let epoch = 0; epoch < this.hyperParameters.epochs; epoch++) {
            const batches = this.createBatches(trainData, this.hyperParameters.batchSize);
            
            for (const batch of batches) {
                const inputs = batch.map(data => this.preprocessFatigueInput(data));
                const targets = batch.map(data => this.encodeFatigueTarget(data.eyeStrain));
                
                this.trainBatch(model, inputs, targets, 'fatigue');
            }
        }
        
        model.accuracy = this.validateModel(model, validData, 'fatigue');
        model.epoch++;
    }

    createBatches(data, batchSize) {
        const batches = [];
        for (let i = 0; i < data.length; i += batchSize) {
            batches.push(data.slice(i, i + batchSize));
        }
        return batches;
    }

    trainBatch(model, inputs, targets, modelType) {
        for (let i = 0; i < inputs.length; i++) {
            const prediction = this.forwardPassAdvanced(model, inputs[i]);
            this.backpropagationAdvanced(model, inputs[i], targets[i], prediction);
        }
    }

    forwardPassAdvanced(model, input) {
        // Implementación de forward pass con múltiples capas
        let activation1 = this.matrixMultiply(input, model.weights1);
        activation1 = this.addBias(activation1, model.biases1);
        activation1 = this.relu(activation1);
        activation1 = this.dropout(activation1, this.hyperParameters.dropout);
        
        if (model.weights3) { // 3 capas
            let activation2 = this.matrixMultiply(activation1, model.weights2);
            activation2 = this.addBias(activation2, model.biases2);
            activation2 = this.relu(activation2);
            
            let output = this.matrixMultiply(activation2, model.weights3);
            output = this.addBias(output, model.biases3);
            return this.sigmoid(output);
        } else { // 2 capas
            let output = this.matrixMultiply(activation1, model.weights2);
            output = this.addBias(output, model.biases2);
            return this.sigmoid(output);
        }
    }

    // Funciones auxiliares avanzadas
    relu(x) {
        return Array.isArray(x) ? x.map(val => Math.max(0, val)) : Math.max(0, x);
    }

    dropout(x, rate) {
        if (!Array.isArray(x)) return x;
        return x.map(val => Math.random() > rate ? val : 0);
    }

    matrixMultiply(a, b) {
        // Implementación simplificada de multiplicación matriz-vector
        const result = new Array(b[0].length).fill(0);
        for (let j = 0; j < b[0].length; j++) {
            for (let i = 0; i < a.length; i++) {
                result[j] += a[i] * b[i][j];
            }
        }
        return result;
    }

    addBias(x, bias) {
        return x.map((val, i) => val + bias[i]);
    }

    // Funciones de preprocesamiento especializadas
    preprocessGazeInput(dataPoint) {
        return [
            dataPoint.rawEye.x / window.innerWidth,
            dataPoint.rawEye.y / window.innerHeight,
            dataPoint.actual.x / window.innerWidth,
            dataPoint.actual.y / window.innerHeight,
            (dataPoint.velocity || 0) / 100, // Normalizar velocidad
            (dataPoint.acceleration || 0) / 10, // Normalizar aceleración
            (dataPoint.jitter || 0) / 50, // Normalizar jitter
            dataPoint.confidence || 0.5,
            dataPoint.eyeStrain || 0,
            (dataPoint.sessionTime || 0) / 60000, // Minutos de sesión
            this.encodeLightingCondition(this.estimateLightingCondition()),
            this.encodeTimeOfDay(),
            this.userBehaviorModel.gazePersistence,
            this.userBehaviorModel.preferredSensitivity / 10,
            this.userBehaviorModel.precisionScore
        ];
    }

    preprocessClickInput(dataPoint) {
        return [
            dataPoint.rawEye.x / window.innerWidth,
            dataPoint.rawEye.y / window.innerHeight,
            (dataPoint.velocity || 0) / 100,
            (dataPoint.jitter || 0) / 50,
            dataPoint.confidence || 0.5,
            dataPoint.eyeStrain || 0,
            this.userBehaviorModel.gazePersistence,
            this.userBehaviorModel.reactionTime / 1000, // Normalizar a segundos
            (dataPoint.sessionTime || 0) / 60000,
            this.encodeLightingCondition(this.estimateLightingCondition()),
            this.getDwellTime(dataPoint),
            this.getProximityToInteractiveElement(dataPoint)
        ];
    }

    preprocessFatigueInput(dataPoint) {
        return [
            (dataPoint.velocity || 0) / 100,
            (dataPoint.acceleration || 0) / 10,
            (dataPoint.jitter || 0) / 50,
            dataPoint.accuracy || 0,
            (dataPoint.sessionTime || 0) / 60000,
            this.getRecentAccuracyTrend(),
            this.getRecentVelocityTrend(),
            this.getClickErrorRate()
        ];
    }

    // Funciones auxiliares de contexto
    getCurrentContext() {
        return {
            velocity: this.calculateCurrentVelocity(),
            acceleration: this.calculateCurrentAcceleration(),
            jitter: this.calculateCurrentJitter(),
            confidence: this.calculateCurrentConfidence(),
            eyeStrain: this.estimateEyeStrain(),
            sessionTime: this.getSessionTime()
        };
    }

    encodeTimeOfDay() {
        const hour = new Date().getHours();
        return Math.sin(2 * Math.PI * hour / 24); // Codificación circular
    }

    getDwellTime(dataPoint) {
        // Calcular tiempo de permanencia en la posición actual
        if (this.trainingData.length < 5) return 0;
        
        const recent = this.trainingData.slice(-5);
        let dwellTime = 0;
        const threshold = 30; // pixels
        
        for (let i = recent.length - 1; i >= 0; i--) {
            const distance = Math.sqrt(
                Math.pow(dataPoint.actual.x - recent[i].actual.x, 2) +
                Math.pow(dataPoint.actual.y - recent[i].actual.y, 2)
            );
            
            if (distance < threshold) {
                dwellTime = Date.now() - recent[i].timestamp;
            } else {
                break;
            }
        }
        
        return Math.min(dwellTime / 1000, 5); // Máximo 5 segundos
    }

    getProximityToInteractiveElement(dataPoint) {
        // Simular proximidad a elementos interactivos
        // En implementación real, esto consultaría el DOM
        const interactiveElements = [
            { x: 100, y: 100, width: 80, height: 40 },
            { x: 200, y: 200, width: 120, height: 50 }
        ];
        
        let minDistance = Infinity;
        interactiveElements.forEach(elem => {
            const centerX = elem.x + elem.width / 2;
            const centerY = elem.y + elem.height / 2;
            const distance = Math.sqrt(
                Math.pow(dataPoint.actual.x - centerX, 2) +
                Math.pow(dataPoint.actual.y - centerY, 2)
            );
            minDistance = Math.min(minDistance, distance);
        });
        
        return Math.max(0, 1 - (minDistance / 200)); // Normalizar a 0-1
    }

    // Análisis de tendencias
    getRecentAccuracyTrend() {
        if (this.trainingData.length < 10) return 0;
        
        const recent = this.trainingData.slice(-10);
        const firstHalf = recent.slice(0, 5);
        const secondHalf = recent.slice(5);
        
        const firstAvg = firstHalf.reduce((sum, data) => sum + data.accuracy, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((sum, data) => sum + data.accuracy, 0) / secondHalf.length;
        
        return secondAvg - firstAvg; // Positivo = mejorando, Negativo = empeorando
    }

    getRecentVelocityTrend() {
        if (this.trainingData.length < 10) return 0;
        
        const recent = this.trainingData.slice(-10);
        const velocities = recent.map(data => data.velocity || 0);
        
        // Calcular tendencia usando regresión lineal simple
        const n = velocities.length;
        const sumX = n * (n - 1) / 2;
        const sumY = velocities.reduce((sum, v) => sum + v, 0);
        const sumXY = velocities.reduce((sum, v, i) => sum + v * i, 0);
        const sumX2 = n * (n - 1) * (2 * n - 1) / 6;
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        return slope;
    }

    getClickErrorRate() {
        if (this.trainingData.length < 20) return 0;
        
        const recent = this.trainingData.slice(-20);
        const clickActions = recent.filter(data => 
            data.userAction && data.userAction.type && 
            data.userAction.type.includes('click')
        );
        
        if (clickActions.length === 0) return 0;
        
        const errors = clickActions.filter(data => data.accuracy < 0.7).length;
        return errors / clickActions.length;
    }

    // Funciones de validación y métricas
    balanceTrainingData() {
        // Mantener balance entre diferentes tipos de datos
        const maxSize = 2000;
        if (this.trainingData.length > maxSize) {
            // Mantener los más recientes y una muestra representativa de los antiguos
            const recent = this.trainingData.slice(-1000);
            const older = this.trainingData.slice(0, -1000);
            const sampledOlder = this.sampleArray(older, 1000);
            
            this.trainingData = [...sampledOlder, ...recent];
        }
    }

    sampleArray(array, sampleSize) {
        const shuffled = this.shuffleArray([...array]);
        return shuffled.slice(0, sampleSize);
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    isAnomalousData(dataPoint) {
        if (!this.baselinePerformance) return false;
        
        // Detectar datos anómalos basado en desviación del baseline
        const accuracy = dataPoint.accuracy;
        const velocity = dataPoint.velocity || 0;
        
        const accuracyDeviation = Math.abs(accuracy - this.baselinePerformance.accuracy);
        const velocityDeviation = Math.abs(velocity - this.baselinePerformance.velocity);
        
        return (accuracyDeviation > this.anomalyThreshold * this.baselinePerformance.accuracyStd) ||
               (velocityDeviation > this.anomalyThreshold * this.baselinePerformance.velocityStd);
    }

    establishBaseline() {
        if (this.trainingData.length < 50) return;
        
        const recent = this.trainingData.slice(-50);
        const accuracies = recent.map(data => data.accuracy);
        const velocities = recent.map(data => data.velocity || 0);
        
        this.baselinePerformance = {
            accuracy: accuracies.reduce((sum, acc) => sum + acc, 0) / accuracies.length,
            velocity: velocities.reduce((sum, vel) => sum + vel, 0) / velocities.length,
            accuracyStd: this.calculateStandardDeviation(accuracies),
            velocityStd: this.calculateStandardDeviation(velocities)
        };
    }

    calculateStandardDeviation(values) {
        const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
        const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
        const variance = squaredDiffs.reduce((sum, diff) => sum + diff, 0) / values.length;
        return Math.sqrt(variance);
    }

    shouldTriggerTraining() {
        // Lógica adaptativa para decidir cuándo entrenar
        const dataPoints = this.trainingData.length;
        
        if (dataPoints < 50) return false;
        if (dataPoints % 100 === 0) return true; // Cada 100 puntos
        
        // Entrenar si la precisión ha bajado significativamente
        if (this.baselinePerformance && this.modelAccuracy < this.baselinePerformance.accuracy * 0.8) {
            return true;
        }
        
        return false;
    }

    encodeLightingCondition(condition) {
        const map = { 'daylight': 1, 'evening': 0.6, 'night': 0.2 };
        return map[condition] || 0.5;
    }

    encodeFatigueLevel(fatigue) {
        const map = { 'fresh': 1, 'moderate': 0.6, 'tired': 0.2 };
        return map[fatigue] || 0.5;
    }

    // Algoritmo simplificado de backpropagation
    backpropagation(input, target) {
        // Forward pass
        const output = this.forwardPass(input);
        
        // Calcular error
        const error = [
            target[0] - output[0],
            target[1] - output[1]
        ];
        
        // Backward pass (simplificado)
        for (let i = 0; i < this.neuralNetwork.weights.length; i++) {
            for (let j = 0; j < this.neuralNetwork.weights[i].length; j++) {
                const gradient = error[j] * input[i];
                this.neuralNetwork.weights[i][j] += this.neuralNetwork.learningRate * gradient;
            }
        }
        
        // Actualizar biases
        for (let j = 0; j < this.neuralNetwork.biases.length; j++) {
            this.neuralNetwork.biases[j] += this.neuralNetwork.learningRate * error[j];
        }
    }

    forwardPass(input) {
        const output = [0, 0];
        
        for (let j = 0; j < 2; j++) {
            let sum = this.neuralNetwork.biases[j];
            for (let i = 0; i < input.length; i++) {
                sum += input[i] * this.neuralNetwork.weights[i][j];
            }
            output[j] = this.sigmoid(sum);
        }
        
        return output;
    }

    sigmoid(x) {
        return 1 / (1 + Math.exp(-x));
    }

    // Predicción mejorada usando ensemble de modelos
    predictOptimalCursorPosition(rawEyePosition, currentPosition) {
        if (this.trainingData.length < 50) {
            return currentPosition; // No hay suficientes datos
        }
        
        // Predicción del modelo de mirada
        const gazeInput = this.preprocessGazeInput({
            rawEye: rawEyePosition,
            actual: currentPosition,
            ...this.getCurrentContext()
        });
        const gazePrediction = this.forwardPassAdvanced(this.models.gaze, gazeInput);
        
        // Predicción de probabilidad de click
        const clickInput = this.preprocessClickInput({
            rawEye: rawEyePosition,
            actual: currentPosition,
            ...this.getCurrentContext()
        });
        const clickProbability = this.forwardPassAdvanced(this.models.click, clickInput)[0];
        
        // Predicción de fatiga
        const fatigueInput = this.preprocessFatigueInput({
            rawEye: rawEyePosition,
            actual: currentPosition,
            ...this.getCurrentContext()
        });
        const fatiguePrediction = this.forwardPassAdvanced(this.models.fatigue, fatigueInput);
        const fatigueLevel = this.argmax(fatiguePrediction);
        
        // Ensemble prediction
        const ensemble = this.combineEnsemblePredictions(
            gazePrediction,
            clickProbability,
            fatigueLevel
        );
        
        // Aplicar Reinforcement Learning
        const rlAdjustment = this.getReinforcementLearningAdjustment(
            rawEyePosition,
            currentPosition
        );
        
        return {
            x: (ensemble[0] * window.innerWidth + rlAdjustment.x),
            y: (ensemble[1] * window.innerHeight + rlAdjustment.y),
            confidence: this.calculateEnsembleConfidence(),
            clickProbability: clickProbability,
            fatigueLevel: fatigueLevel
        };
    }

    combineEnsemblePredictions(gazePred, clickProb, fatigueLevel) {
        // Ajustar pesos del ensemble basado en fatiga
        let weights = [...this.ensembleWeights];
        if (fatigueLevel === 2) { // tired
            weights[0] *= 0.7; // Reducir peso de predicción de mirada
            weights[1] *= 1.3; // Aumentar peso de predicción de click
        }
        
        // Normalizar pesos
        const totalWeight = weights.reduce((sum, w) => sum + w, 0);
        weights = weights.map(w => w / totalWeight);
        
        return [
            gazePred[0] * weights[0] + gazePred[0] * weights[1],
            gazePred[1] * weights[0] + gazePred[1] * weights[2]
        ];
    }

    // Reinforcement Learning para ajustes adaptativos
    getReinforcementLearningAdjustment(rawEye, currentPos) {
        const state = this.encodeState(rawEye, currentPos);
        const stateKey = this.stateToString(state);
        
        if (!this.qTable.has(stateKey)) {
            this.qTable.set(stateKey, new Array(9).fill(0)); // 9 acciones posibles
        }
        
        const qValues = this.qTable.get(stateKey);
        let action;
        
        // Epsilon-greedy policy
        if (Math.random() < this.epsilon) {
            action = Math.floor(Math.random() * 9); // Explorar
        } else {
            action = this.argmax(qValues); // Explotar
        }
        
        return this.actionToAdjustment(action);
    }

    encodeState(rawEye, currentPos) {
        // Codificar estado en formato discreto
        const screenQuadX = Math.floor((rawEye.x / window.innerWidth) * 3);
        const screenQuadY = Math.floor((rawEye.y / window.innerHeight) * 3);
        const cursorQuadX = Math.floor((currentPos.x / window.innerWidth) * 3);
        const cursorQuadY = Math.floor((currentPos.y / window.innerHeight) * 3);
        
        return [screenQuadX, screenQuadY, cursorQuadX, cursorQuadY];
    }

    stateToString(state) {
        return state.join('_');
    }

    actionToAdjustment(action) {
        // Convertir acción a ajuste de posición
        const adjustments = [
            { x: -10, y: -10 }, { x: 0, y: -10 }, { x: 10, y: -10 },
            { x: -10, y: 0 },  { x: 0, y: 0 },   { x: 10, y: 0 },
            { x: -10, y: 10 }, { x: 0, y: 10 },  { x: 10, y: 10 }
        ];
        
        return adjustments[action] || { x: 0, y: 0 };
    }

    argmax(array) {
        return array.reduce((maxIndex, current, index, arr) => 
            current > arr[maxIndex] ? index : maxIndex, 0);
    }

    // Análisis de patrones de comportamiento del usuario
    analyzeUserBehavior() {
        if (this.trainingData.length < 50) return;
        
        const recentData = this.trainingData.slice(-100);
        
        // Analizar persistencia de mirada
        const dwellTimes = [];
        let currentDwell = 0;
        let lastPosition = null;
        
        recentData.forEach(data => {
            if (lastPosition) {
                const distance = Math.sqrt(
                    Math.pow(data.actual.x - lastPosition.x, 2) + 
                    Math.pow(data.actual.y - lastPosition.y, 2)
                );
                
                if (distance < 50) { // Dentro de 50px se considera misma posición
                    currentDwell++;
                } else {
                    if (currentDwell > 0) dwellTimes.push(currentDwell);
                    currentDwell = 0;
                }
            }
            lastPosition = data.actual;
        });
        
        // Actualizar modelo de comportamiento
        if (dwellTimes.length > 0) {
            const avgDwell = dwellTimes.reduce((a, b) => a + b, 0) / dwellTimes.length;
            this.userBehaviorModel.gazePersistence = Math.min(1, avgDwell / 10);
        }
        
        // Analizar precisión por sensibilidad
        const accuracyBySensitivity = {};
        recentData.forEach(data => {
            const sens = Math.round(this.userBehaviorModel.preferredSensitivity);
            if (!accuracyBySensitivity[sens]) accuracyBySensitivity[sens] = [];
            accuracyBySensitivity[sens].push(data.accuracy);
        });
        
        // Encontrar sensibilidad óptima
        let bestSensitivity = this.userBehaviorModel.preferredSensitivity;
        let bestAccuracy = 0;
        
        Object.keys(accuracyBySensitivity).forEach(sens => {
            const avg = accuracyBySensitivity[sens].reduce((a, b) => a + b, 0) / accuracyBySensitivity[sens].length;
            if (avg > bestAccuracy) {
                bestAccuracy = avg;
                bestSensitivity = parseInt(sens);
            }
        });
        
        this.userBehaviorModel.preferredSensitivity = bestSensitivity;
        
        console.log('User Behavior Analysis:', this.userBehaviorModel);
    }

    updateModelAccuracy() {
        if (this.trainingData.length < 10) return;
        
        const recent = this.trainingData.slice(-50);
        this.modelAccuracy = recent.reduce((sum, data) => sum + data.accuracy, 0) / recent.length;
    }

    // Recomendaciones adaptativas
    getAdaptiveRecommendations() {
        this.analyzeUserBehavior();
        
        const recommendations = {
            sensitivity: this.userBehaviorModel.preferredSensitivity,
            dwellTime: Math.round(1500 / this.userBehaviorModel.gazePersistence),
            calibrationNeeded: this.modelAccuracy < 0.7,
            fatigue: this.estimateUserFatigue(),
            improvements: []
        };
        
        if (this.modelAccuracy < 0.6) {
            recommendations.improvements.push('Considera recalibrar el sistema');
        }
        
        if (this.estimateUserFatigue() === 'tired') {
            recommendations.improvements.push('Toma un descanso para mejorar la precisión');
        }
        
        return recommendations;
    }

    // Persistencia de datos
    saveTrainingData() {
        const data = {
            trainingData: this.trainingData.slice(-500), // Guardar últimos 500 puntos
            neuralNetwork: this.neuralNetwork,
            userBehaviorModel: this.userBehaviorModel,
            modelAccuracy: this.modelAccuracy,
            lastUpdated: Date.now()
        };
        
        localStorage.setItem('eyetracking_ml_data', JSON.stringify(data));
    }

    loadPreviousTrainingData() {
        try {
            const saved = localStorage.getItem('eyetracking_ml_data');
            if (saved) {
                const data = JSON.parse(saved);
                this.trainingData = data.trainingData || [];
                this.neuralNetwork = data.neuralNetwork || this.neuralNetwork;
                this.userBehaviorModel = { ...this.userBehaviorModel, ...data.userBehaviorModel };
                this.modelAccuracy = data.modelAccuracy || 0;
                
                console.log(`Loaded ${this.trainingData.length} previous training samples`);
            }
        } catch (error) {
            console.warn('Error loading previous training data:', error);
        }
    }

    // Métodos públicos mejorados para integración
    reset() {
        this.trainingData = [];
        this.validationData = [];
        this.crossValidationScores = [];
        this.qTable.clear();
        
        this.initializeAdvancedML();
        
        localStorage.removeItem('eyetracking_ml_advanced_data');
        console.log('Advanced ML model reset');
    }

    getAdvancedStats() {
        return {
            trainingDataPoints: this.trainingData.length,
            models: {
                gaze: {
                    accuracy: this.models.gaze.accuracy,
                    epochs: this.models.gaze.epoch
                },
                click: {
                    accuracy: this.models.click.accuracy,
                    epochs: this.models.click.epoch
                },
                fatigue: {
                    accuracy: this.models.fatigue.accuracy,
                    epochs: this.models.fatigue.epoch
                }
            },
            userBehavior: this.userBehaviorModel,
            isTraining: this.isTraining,
            ensembleWeights: this.ensembleWeights,
            hyperParameters: this.hyperParameters,
            crossValidationScore: this.getCrossValidationAverage(),
            anomalyDetectionActive: !!this.baselinePerformance
        };
    }

    // Alias para compatibilidad con código anterior
    getMLStats() {
        return this.getAdvancedStats();
    }

    getStats() {
        return this.getAdvancedStats();
    }

    getCrossValidationAverage() {
        if (this.crossValidationScores.length === 0) return 0;
        return this.crossValidationScores.reduce((sum, score) => sum + score, 0) / this.crossValidationScores.length;
    }

    getEnhancedRecommendations() {
        this.analyzeAdvancedUserBehavior();
        
        const baseRecommendations = this.getAdaptiveRecommendations();
        
        // Recomendaciones mejoradas basadas en modelos especializados
        const enhancedRecommendations = {
            ...baseRecommendations,
            confidence: this.calculateEnsembleConfidence(),
            modelRecommendations: {
                gazeOptimization: this.getGazeOptimizationTips(),
                clickPrediction: this.getClickPredictionInsights(),
                fatigueManagement: this.getFatigueManagementTips()
            },
            advancedSettings: {
                reinforcementLearning: this.shouldEnableRL(),
                anomalyDetection: this.shouldEnableAnomalyDetection(),
                adaptiveLearningRate: this.getOptimalLearningRate()
            }
        };
        
        return enhancedRecommendations;
    }

    calculateEnsembleConfidence() {
        const gazeConf = this.models.gaze.accuracy || 0;
        const clickConf = this.models.click.accuracy || 0;
        const fatigueConf = this.models.fatigue.accuracy || 0;
        
        return (gazeConf * 0.5 + clickConf * 0.3 + fatigueConf * 0.2);
    }

    getGazeOptimizationTips() {
        const tips = [];
        
        if (this.models.gaze.accuracy < 0.7) {
            tips.push('Considera realizar calibración adicional');
            tips.push('Mantén la cabeza más estable durante el uso');
        }
        
        if (this.userBehaviorModel.eyeStrain > 0.6) {
            tips.push('Toma descansos más frecuentes');
            tips.push('Ajusta la iluminación del ambiente');
        }
        
        return tips;
    }

    getClickPredictionInsights() {
        const insights = [];
        
        if (this.models.click.accuracy < 0.6) {
            insights.push('El sistema está aprendiendo tus patrones de click');
            insights.push('Mantén consistencia en tus intenciones de click');
        }
        
        if (this.userBehaviorModel.reactionTime > 1500) {
            insights.push('Considera reducir el tiempo de permanencia');
        }
        
        return insights;
    }

    getFatigueManagementTips() {
        const tips = [];
        
        const currentFatigue = this.estimateUserFatigue();
        
        if (currentFatigue === 'tired') {
            tips.push('🛑 Toma un descanso de 5-10 minutos');
            tips.push('💧 Hidrátate y parpadea más frecuentemente');
            tips.push('🔆 Verifica que la iluminación sea adecuada');
        } else if (currentFatigue === 'moderate') {
            tips.push('⚠️ Considera un breve descanso');
            tips.push('👁️ Realiza ejercicios de relajación ocular');
        }
        
        return tips;
    }

    shouldEnableRL() {
        return this.trainingData.length > 200 && this.models.gaze.accuracy > 0.6;
    }

    shouldEnableAnomalyDetection() {
        return this.trainingData.length > 100 && !!this.baselinePerformance;
    }

    getOptimalLearningRate() {
        // Ajustar learning rate basado en rendimiento
        if (this.models.gaze.accuracy > 0.8) {
            return this.hyperParameters.learningRate * 0.5; // Reducir para estabilidad
        } else if (this.models.gaze.accuracy < 0.5) {
            return this.hyperParameters.learningRate * 1.5; // Aumentar para convergencia más rápida
        }
        
        return this.hyperParameters.learningRate;
    }

    // Persistencia de datos avanzada
    saveAdvancedTrainingData() {
        const data = {
            trainingData: this.trainingData.slice(-1000), // Últimos 1000 puntos
            validationData: this.validationData.slice(-200),
            models: this.models,
            userBehaviorModel: this.userBehaviorModel,
            hyperParameters: this.hyperParameters,
            ensembleWeights: this.ensembleWeights,
            qTable: Array.from(this.qTable.entries()), // Convertir Map a Array
            crossValidationScores: this.crossValidationScores,
            baselinePerformance: this.baselinePerformance,
            lastUpdated: Date.now(),
            version: '2.0'
        };
        
        localStorage.setItem('eyetracking_ml_advanced_data', JSON.stringify(data));
        console.log('Advanced ML data saved');
    }

    loadAdvancedTrainingData() {
        try {
            const saved = localStorage.getItem('eyetracking_ml_advanced_data');
            if (saved) {
                const data = JSON.parse(saved);
                
                if (data.version === '2.0') {
                    this.trainingData = data.trainingData || [];
                    this.validationData = data.validationData || [];
                    this.models = data.models || this.models;
                    this.userBehaviorModel = { ...this.userBehaviorModel, ...data.userBehaviorModel };
                    this.hyperParameters = { ...this.hyperParameters, ...data.hyperParameters };
                    this.ensembleWeights = data.ensembleWeights || this.ensembleWeights;
                    this.crossValidationScores = data.crossValidationScores || [];
                    this.baselinePerformance = data.baselinePerformance;
                    
                    // Restaurar Q-table
                    if (data.qTable) {
                        this.qTable = new Map(data.qTable);
                    }
                    
                    console.log(`Loaded advanced ML data: ${this.trainingData.length} training samples`);
                } else {
                    console.log('Outdated ML data version, starting fresh');
                }
            }
        } catch (error) {
            console.warn('Error loading advanced training data:', error);
        }
    }

    // Análisis de comportamiento del usuario avanzado
    analyzeAdvancedUserBehavior() {
        if (this.trainingData.length < 100) return;
        
        const recentData = this.trainingData.slice(-200);
        
        // Analizar patrones de precisión
        this.analyzeAccuracyPatterns(recentData);
        
        // Analizar patrones temporales
        this.analyzeTemporalPatterns(recentData);
        
        // Analizar patrones de fatiga
        this.analyzeFatiguePatterns(recentData);
        
        // Detectar ojo dominante
        this.detectDominantEye(recentData);
        
        console.log('Advanced user behavior analysis completed');
    }

    analyzeAccuracyPatterns(data) {
        const accuracies = data.map(d => d.accuracy);
        const avg = accuracies.reduce((sum, acc) => sum + acc, 0) / accuracies.length;
        
        this.userBehaviorModel.precisionScore = avg;
        
        // Detectar tendencia
        const recent = accuracies.slice(-50);
        const older = accuracies.slice(-100, -50);
        
        const recentAvg = recent.reduce((sum, acc) => sum + acc, 0) / recent.length;
        const olderAvg = older.reduce((sum, acc) => sum + acc, 0) / older.length;
        
        if (recentAvg > olderAvg + 0.1) {
            this.userBehaviorModel.eyeMovementStyle = 'improving';
        } else if (recentAvg < olderAvg - 0.1) {
            this.userBehaviorModel.eyeMovementStyle = 'declining';
        } else {
            this.userBehaviorModel.eyeMovementStyle = 'stable';
        }
    }

    analyzeTemporalPatterns(data) {
        const clickActions = data.filter(d => d.userAction && d.userAction.type === 'dwell_click');
        
        if (clickActions.length > 10) {
            const reactionTimes = [];
            
            for (let i = 1; i < clickActions.length; i++) {
                const timeDiff = clickActions[i].timestamp - clickActions[i-1].timestamp;
                if (timeDiff < 10000) { // Menos de 10 segundos
                    reactionTimes.push(timeDiff);
                }
            }
            
            if (reactionTimes.length > 0) {
                this.userBehaviorModel.reactionTime = 
                    reactionTimes.reduce((sum, time) => sum + time, 0) / reactionTimes.length;
            }
        }
    }

    analyzeFatiguePatterns(data) {
        const fatigueScores = data.map(d => d.eyeStrain || 0);
        const avgFatigue = fatigueScores.reduce((sum, score) => sum + score, 0) / fatigueScores.length;
        
        this.userBehaviorModel.fatigueResistance = 1 - avgFatigue;
    }

    detectDominantEye(data) {
        // Análisis simplificado de dominancia ocular basado en consistencia
        const leftBias = data.filter(d => d.rawEye.x < window.innerWidth / 2).length;
        const rightBias = data.filter(d => d.rawEye.x >= window.innerWidth / 2).length;
        
        if (leftBias > rightBias * 1.2) {
            this.userBehaviorModel.dominantEye = 'left';
        } else if (rightBias > leftBias * 1.2) {
            this.userBehaviorModel.dominantEye = 'right';
        } else {
            this.userBehaviorModel.dominantEye = 'balanced';
        }
    }

    // Funciones auxiliares que faltaban
    performCrossValidation() {
        // Implementación simplificada de validación cruzada
        if (this.trainingData.length < 100) return;
        
        const folds = 5;
        const foldSize = Math.floor(this.trainingData.length / folds);
        let totalScore = 0;
        
        for (let i = 0; i < folds; i++) {
            const testStart = i * foldSize;
            const testEnd = (i + 1) * foldSize;
            
            const testData = this.trainingData.slice(testStart, testEnd);
            const trainData = [
                ...this.trainingData.slice(0, testStart),
                ...this.trainingData.slice(testEnd)
            ];
            
            // Simular entrenamiento y evaluación
            const score = this.evaluateFold(trainData, testData);
            totalScore += score;
        }
        
        const avgScore = totalScore / folds;
        this.crossValidationScores.push(avgScore);
        
        // Mantener solo los últimos 10 scores
        if (this.crossValidationScores.length > 10) {
            this.crossValidationScores = this.crossValidationScores.slice(-10);
        }
    }

    evaluateFold(trainData, testData) {
        // Evaluación simplificada
        let totalError = 0;
        
        testData.forEach(testPoint => {
            const prediction = this.simplePrediction(testPoint);
            const error = Math.abs(prediction.accuracy - testPoint.accuracy);
            totalError += error;
        });
        
        return 1 - (totalError / testData.length);
    }

    simplePrediction(dataPoint) {
        // Predicción simplificada para validación cruzada
        return { accuracy: this.userBehaviorModel.precisionScore || 0.5 };
    }

    adaptHyperParameters() {
        // Ajustar hiperparámetros basado en rendimiento
        const avgAccuracy = (this.models.gaze.accuracy + this.models.click.accuracy + this.models.fatigue.accuracy) / 3;
        
        if (avgAccuracy < 0.6) {
            this.hyperParameters.learningRate = Math.min(0.05, this.hyperParameters.learningRate * 1.1);
        } else if (avgAccuracy > 0.8) {
            this.hyperParameters.learningRate = Math.max(0.001, this.hyperParameters.learningRate * 0.9);
        }
    }

    logTrainingResults() {
        console.log('=== Advanced ML Training Results ===');
        console.log(`Gaze Model - Accuracy: ${this.models.gaze.accuracy.toFixed(3)}, Epochs: ${this.models.gaze.epoch}`);
        console.log(`Click Model - Accuracy: ${this.models.click.accuracy.toFixed(3)}, Epochs: ${this.models.click.epoch}`);
        console.log(`Fatigue Model - Accuracy: ${this.models.fatigue.accuracy.toFixed(3)}, Epochs: ${this.models.fatigue.epoch}`);
        console.log(`Cross Validation Score: ${this.getCrossValidationAverage().toFixed(3)}`);
        console.log(`User Behavior:`, this.userBehaviorModel);
        console.log('=======================================');
    }
}

// Exportar clase para uso en otras partes de la aplicación
window.EyeTrackingML = EyeTrackingML;