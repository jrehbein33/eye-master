// Motor ML simplificado para debugging
console.log('🧠 Cargando ML engine simple...');

class SimpleMachineLearning {
    constructor() {
        console.log('🔧 Inicializando SimpleMachineLearning...');
        
        try {
            this.trainingData = [];
            this.isTraining = false;
            this.modelAccuracy = 0;
            
            // Modelos simplificados
            this.models = {
                gaze: { accuracy: 0.5, epoch: 0 },
                click: { accuracy: 0.5, epoch: 0 },
                fatigue: { accuracy: 0.5, epoch: 0 }
            };
            
            this.userBehaviorModel = {
                precisionScore: 0.5,
                dominantEye: 'balanced',
                eyeMovementStyle: 'stable',
                fatigueResistance: 0.8,
                reactionTime: 800
            };
            
            console.log('✅ SimpleMachineLearning inicializado');
        } catch (error) {
            console.error('❌ Error en SimpleMachineLearning:', error);
            throw error;
        }
    }
    
    addTrainingData(gazeData, userAction) {
        try {
            this.trainingData.push({
                timestamp: Date.now(),
                gaze: gazeData,
                action: userAction,
                accuracy: Math.random() * 0.5 + 0.5 // Simular precisión
            });
            
            // Limitar tamaño de datos
            if (this.trainingData.length > 1000) {
                this.trainingData = this.trainingData.slice(-800);
            }
            
            // Simular mejora del modelo
            if (this.trainingData.length > 10) {
                this.models.gaze.accuracy = Math.min(0.9, this.models.gaze.accuracy + 0.001);
                this.models.click.accuracy = Math.min(0.9, this.models.click.accuracy + 0.001);
                this.models.fatigue.accuracy = Math.min(0.9, this.models.fatigue.accuracy + 0.001);
            }
            
        } catch (error) {
            console.error('Error añadiendo datos de entrenamiento:', error);
        }
    }
    
    predictOptimalCursorPosition(rawEye, currentGaze) {
        try {
            // Predicción simplificada
            return {
                x: currentGaze.x + (Math.random() - 0.5) * 10,
                y: currentGaze.y + (Math.random() - 0.5) * 10,
                confidence: this.models.gaze.accuracy
            };
        } catch (error) {
            console.error('Error en predicción:', error);
            return { x: currentGaze.x, y: currentGaze.y, confidence: 0 };
        }
    }
    
    getAdvancedStats() {
        return {
            trainingDataPoints: this.trainingData.length,
            models: this.models,
            userBehavior: this.userBehaviorModel,
            isTraining: this.isTraining,
            ensembleWeights: { gaze: 0.5, click: 0.3, fatigue: 0.2 },
            hyperParameters: { learningRate: 0.01 },
            crossValidationScore: 0.75,
            anomalyDetectionActive: false
        };
    }
    
    getEnhancedRecommendations() {
        return {
            sensitivity: this.calculateOptimalSensitivity(),
            dwellTime: 1000,
            fatigue: this.estimateUserFatigue(),
            confidence: this.models.gaze.accuracy,
            calibrationNeeded: this.trainingData.length < 50,
            improvements: this.generateImprovements(),
            modelRecommendations: {
                gazeOptimization: ['Sistema funcionando correctamente'],
                clickPrediction: ['Continúa usando el sistema para mejorar'],
                fatigueManagement: ['Toma descansos regulares']
            },
            advancedSettings: {
                reinforcementLearning: this.trainingData.length > 100,
                anomalyDetection: false,
                adaptiveLearningRate: 0.01
            }
        };
    }
    
    calculateOptimalSensitivity() {
        // Sensibilidad basada en precisión actual
        if (this.models.gaze.accuracy > 0.8) return 6;
        if (this.models.gaze.accuracy > 0.6) return 5;
        return 4;
    }
    
    estimateUserFatigue() {
        const hour = new Date().getHours();
        if (hour < 9 || hour > 18) return 'tired';
        if (this.trainingData.length > 500) return 'moderate';
        return 'fresh';
    }
    
    generateImprovements() {
        const improvements = [];
        
        if (this.trainingData.length < 100) {
            improvements.push('Continúa usando el sistema para recopilar más datos');
        }
        
        if (this.models.gaze.accuracy < 0.7) {
            improvements.push('Considera realizar calibración adicional');
        }
        
        return improvements;
    }
    
    reset() {
        this.trainingData = [];
        this.models = {
            gaze: { accuracy: 0.5, epoch: 0 },
            click: { accuracy: 0.5, epoch: 0 },
            fatigue: { accuracy: 0.5, epoch: 0 }
        };
        console.log('🔄 ML model reset');
    }
    
    // Métodos de compatibilidad
    getStats() {
        return {
            trainingDataPoints: this.trainingData.length,
            modelAccuracy: this.models.gaze.accuracy,
            epochs: this.models.gaze.epoch,
            userBehavior: this.userBehaviorModel,
            isTraining: this.isTraining
        };
    }
    
    getMLRecommendations() {
        return this.getEnhancedRecommendations();
    }
}

// Alias para compatibilidad
window.EyeTrackingML = SimpleMachineLearning;

console.log('✅ ML engine simple cargado completamente');