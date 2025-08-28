// Quantum Circuit Simulator Frontend JavaScript

class CircuitRenderer {
    constructor() {
        this.svg = document.getElementById('circuitSvg');
        this.width = 900;
        this.height = 300;
        this.qubitY = [80, 180]; // Y positions for qubits 0 and 1
        this.gatePositions = [150, 220, 290, 360, 430, 500, 570]; // X positions for gates with better spacing
        this.mode = 'superdense'; // 'superdense' or 'custom'
        this.customGates = [];
        this.numQubits = 2;
        
        // Step-by-step functionality
        this.stepByStepMode = false;
        this.currentStep = 0;
        this.totalSteps = 0;
        this.animationSteps = [];
        this.isAnimating = false;
        
        // State management for efficient navigation
        this.savedStates = new Map(); // Maps step index to complete circuit state
        this.lastSimulationResults = null; // Store simulation results for probability analysis
        this.qubitStates = new Map(); // Track qubit positions and states
        
        this.initializeSVG();
        this.drawBaseCircuit();
        this.setupDropZones();
        this.setupStepControls();
    }

    initializeSVG() {
        this.svg.setAttribute('viewBox', `0 0 ${this.width} ${this.height}`);
        this.svg.innerHTML = ''; // Clear any existing content
    }

    drawBaseCircuit() {
        if (this.mode === 'superdense') {
            this.drawSuperdenseBaseCircuit();
        } else {
            this.drawCustomBaseCircuit();
        }
    }

    drawSuperdenseBaseCircuit() {
        // Draw qubit lines
        this.drawQubitLine(0, 50, 750, this.qubitY[0]);
        this.drawQubitLine(1, 50, 750, this.qubitY[1]);
        
        // Draw classical bit lines (dashed)
        this.drawClassicalLine(550, 750, this.qubitY[0] + 30);
        this.drawClassicalLine(550, 750, this.qubitY[1] + 30);
        
        // Label qubits with visual qubits
        this.addText('|0⟩', 20, this.qubitY[0], 'qubit-label');
        this.addText('|0⟩', 20, this.qubitY[1], 'qubit-label');
        
        // Add visual qubits beside the lines
        this.drawQubit(0, 50, this.qubitY[0], 'qubit-0');
        this.drawQubit(1, 50, this.qubitY[1], 'qubit-1');
        
        // Label classical bits
        this.addText('c[0]', 20, this.qubitY[0] + 30, 'classical-label');
        this.addText('c[1]', 20, this.qubitY[1] + 30, 'classical-label');
        
        // Draw all gates permanently with equal spacing (80px apart)
        this.gatePositions = [120, 200, 280, 360, 440, 520, 600]; // Better equal spacing
        
        // 1. Initial Hadamard gate (always present)
        this.drawGate('H', this.gatePositions[0], this.qubitY[0], 'hadamard-gate');
        
        // 2. Bell pair CNOT (always present)
        this.drawCNOTGate(this.gatePositions[1], this.qubitY[0], this.qubitY[1], 'bell-cnot');
        
        // 3. Alice's encoding gates (based on selected bits)
        this.drawEncodingGatesBasedOnSelection();
        
        // 4. Barrier for visual separation
        this.drawBarrier(this.gatePositions[3]);
        
        // 5. Bob's decoding CNOT
        this.drawCNOTGate(this.gatePositions[4], this.qubitY[0], this.qubitY[1], 'decode-cnot');
        
        // 6. Bob's Hadamard
        this.drawGate('H', this.gatePositions[5], this.qubitY[0], 'decode-hadamard');
        
        // 7. Measurement gates
        this.drawMeasurement(this.gatePositions[6], this.qubitY[0], 'measure-0');
        this.drawMeasurement(this.gatePositions[6], this.qubitY[1], 'measure-1');
        
        // Add gate position labels for clarity
        this.addText('Step 1', this.gatePositions[0], 40, 'step-label');
        this.addText('Step 2', this.gatePositions[1], 40, 'step-label');
        this.addText('Alice', this.gatePositions[2], 40, 'step-label');
        this.addText('Step 4', this.gatePositions[4], 40, 'step-label');
        this.addText('Step 5', this.gatePositions[5], 40, 'step-label');
        this.addText('Measure', this.gatePositions[6], 40, 'step-label');
    }
    
    drawEncodingGatesBasedOnSelection() {
        // Clear any existing encoding gates first
        const existingEncodingGates = this.svg.querySelectorAll('.encoding-gate');
        existingEncodingGates.forEach(gate => gate.remove());
        
        // Get current selection from dropdown
        const bitsSelect = document.getElementById('bitsSelect');
        const selectedBits = bitsSelect ? bitsSelect.value : '00';
        
        // Draw gates based on selection
        const encodingX = this.gatePositions[2];
        
        switch (selectedBits) {
            case '00': // Identity - no gates visible
                this.addText('I', encodingX, this.qubitY[0], 'encoding-identity');
                document.getElementById('encoding-identity')?.classList.add('encoding-gate');
                break;
                
            case '01': // X gate
                this.drawGate('X', encodingX, this.qubitY[0], 'encoding-x-gate');
                document.getElementById('encoding-x-gate')?.classList.add('encoding-gate');
                break;
                
            case '10': // Z gate
                this.drawGate('Z', encodingX, this.qubitY[0], 'encoding-z-gate');
                document.getElementById('encoding-z-gate')?.classList.add('encoding-gate');
                break;
                
            case '11': // X and Z gates
                this.drawGate('X', encodingX - 20, this.qubitY[0], 'encoding-x-gate');
                this.drawGate('Z', encodingX + 20, this.qubitY[0], 'encoding-z-gate');
                document.getElementById('encoding-x-gate')?.classList.add('encoding-gate');
                document.getElementById('encoding-z-gate')?.classList.add('encoding-gate');
                break;
        }
    }

    drawCustomBaseCircuit() {
        // Adjust height for custom number of qubits
        this.height = 100 + (this.numQubits * 80);
        this.svg.setAttribute('height', this.height);
        this.svg.setAttribute('viewBox', `0 0 ${this.width} ${this.height}`);
        
        // Recalculate qubit positions
        this.qubitY = [];
        for (let i = 0; i < this.numQubits; i++) {
            this.qubitY[i] = 80 + (i * 80);
        }
        
        // Draw qubit lines with drop zones and qubits
        for (let i = 0; i < this.numQubits; i++) {
            this.drawQubitLineWithDropZones(i, 70, 750, this.qubitY[i]);
            this.addText(`|${i}⟩`, 20, this.qubitY[i], 'qubit-label');
            
            // Add visual qubits beside the lines
            this.drawQubit(i, 70, this.qubitY[i], `qubit-${i}`);
        }
        
        // Render custom gates
        this.renderCustomGates();
    }

    drawQubitLineWithDropZones(qubitId, x1, x2, y) {
        // Draw the qubit line
        this.drawQubitLine(qubitId, x1, x2, y);
        
        // Add drop zones along the line with proper spacing
        for (let i = 0; i < 8; i++) {
            const dropX = 120 + (i * 80); // Better spacing for drop zones
            this.createSVGDropZone(dropX, y, qubitId, i);
        }
    }

    createSVGDropZone(x, y, qubit, position) {
        const dropZone = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        dropZone.setAttribute('x', x - 30);
        dropZone.setAttribute('y', y - 30); // Increased size for better centering
        dropZone.setAttribute('width', 60);
        dropZone.setAttribute('height', 60);
        dropZone.setAttribute('rx', 8);
        dropZone.classList.add('svg-drop-zone');
        dropZone.dataset.qubit = qubit;
        dropZone.dataset.position = position;
        dropZone.style.fill = 'rgba(102, 126, 234, 0.1)';
        dropZone.style.stroke = '#c3cfe2';
        dropZone.style.strokeWidth = '2';
        dropZone.style.strokeDasharray = '5,5';
        dropZone.style.display = this.mode === 'custom' ? 'block' : 'none';
        
        // Add event listeners
        dropZone.addEventListener('dragover', this.handleSVGDragOver.bind(this));
        dropZone.addEventListener('drop', this.handleSVGDrop.bind(this));
        dropZone.addEventListener('dragleave', this.handleSVGDragLeave.bind(this));
        
        this.svg.appendChild(dropZone);
    }

    setupStepControls() {
        const stepToggle = document.getElementById('stepByStepToggle');
        const stepControls = document.getElementById('stepControls');
        const stepNavigation = document.getElementById('stepNavigation');
        const prevButton = document.getElementById('prevStep');
        const nextButton = document.getElementById('nextStep');
        const bitsSelect = document.getElementById('bitsSelect');
        
        // Show step controls for both modes
        stepControls.classList.remove('hidden');
        
        // Update circuit when selection changes
        if (bitsSelect) {
            bitsSelect.addEventListener('change', () => {
                if (this.mode === 'superdense') {
                    this.drawEncodingGatesBasedOnSelection();
                    // Update step-by-step analysis if active
                    if (this.stepByStepMode) {
                        this.prepareSuperdenseSteps();
                        this.executeStepWithAnalysis(this.currentStep);
                    }
                }
            });
        }
        
        stepToggle.addEventListener('change', (e) => {
            this.stepByStepMode = e.target.checked;
            if (this.stepByStepMode) {
                stepNavigation.classList.remove('hidden');
                this.prepareStepByStepAnalysis();
            } else {
                stepNavigation.classList.add('hidden');
                this.resetAnimation();
                this.clearProbabilityAnalysis();
            }
        });
        
        prevButton.addEventListener('click', () => {
            if (this.currentStep > 0) {
                // Remove the current step state
                this.removeStepState(this.currentStep);
                this.currentStep--;
                // Restore the previous step state
                this.restoreStepState(this.currentStep);
                this.updateStepIndicator();
            }
        });
        
        nextButton.addEventListener('click', () => {
            if (this.currentStep < this.totalSteps - 1) {
                this.currentStep++;
                // Always execute and save the new step
                this.executeAndSaveStep(this.currentStep);
                this.updateStepIndicator();
            }
        });
    }
    
    prepareStepByStepAnalysis() {
        // Clear previous states
        this.resetStepStates();
        
        if (this.mode === 'superdense') {
            this.prepareSuperdenseSteps();
        } else if (this.mode === 'custom') {
            this.prepareCustomSteps();
        }
        
        this.currentStep = 0;
        this.updateStepIndicator();
        this.resetToInitialState();
        // Execute and save initial state
        this.executeAndSaveStep(0);
    }
    
    resetStepStates() {
        // Clear all saved states and step data
        this.savedStates.clear();
        this.stepStates = [];
        this.qubitStates.clear();
        
        // Clear any existing visual effects
        this.hideEntanglementConnection();
        this.svg.querySelectorAll('.qubit-trail').forEach(trail => trail.remove());
        
        // Reset qubit classes
        this.svg.querySelectorAll('.qubit').forEach(qubit => {
            qubit.className = 'qubit';
            if (qubit.id.includes('0')) {
                qubit.classList.add('qubit-0');
            } else if (qubit.id.includes('1')) {
                qubit.classList.add('qubit-1');
            }
        });
    }
    
    prepareSuperdenseSteps() {
        const inputBits = this.getCurrentEncoding();
        const encodingDesc = this.getEncodingDescription(inputBits);
        
        this.animationSteps = [
            { 
                name: 'Initial State', 
                description: 'Two qubits initialized to |00⟩ (computational basis)',
                quantumState: { '00': 1.0 },
                qubits: 2,
                gatePosition: null,
                stepType: 'initial'
            },
            { 
                name: 'Hadamard Gate', 
                description: 'H gate on qubit 0 creates superposition: (|00⟩ + |10⟩)/√2',
                quantumState: { '00': 0.5, '10': 0.5 },
                qubits: 2,
                gatePosition: this.gatePositions[0],
                stepType: 'hadamard'
            },
            { 
                name: 'Bell Pair Creation', 
                description: 'CNOT creates maximally entangled Bell state: (|00⟩ + |11⟩)/√2',
                quantumState: { '00': 0.5, '11': 0.5 },
                qubits: 2,
                gatePosition: this.gatePositions[1],
                stepType: 'bell_pair'
            },
            { 
                name: `Alice Encoding (${inputBits})`, 
                description: `Alice applies ${encodingDesc} to encode message "${inputBits}"`,
                quantumState: this.getEncodedState(inputBits),
                qubits: 2,
                gatePosition: this.gatePositions[2],
                stepType: 'encoding',
                encodingBits: inputBits
            },
            { 
                name: 'Bob CNOT Decoding', 
                description: 'Bob applies CNOT to disentangle and begin decoding process',
                quantumState: this.getBobCNOTState(inputBits),
                qubits: 2,
                gatePosition: this.gatePositions[4],
                stepType: 'bob_cnot'
            },
            { 
                name: 'Bob Hadamard Decoding', 
                description: 'Bob applies H gate to complete decoding, preparing for measurement',
                quantumState: this.getBobHadamardState(inputBits, true), // Pre-measurement state
                qubits: 2,
                gatePosition: this.gatePositions[5],
                stepType: 'bob_hadamard'
            },
            { 
                name: 'Final Measurement', 
                description: `Measurement collapses to |${inputBits}⟩ revealing Alice's message`,
                quantumState: { [inputBits]: 1.0 },
                qubits: 2,
                gatePosition: this.gatePositions[6],
                stepType: 'measurement'
            }
        ];
        this.totalSteps = this.animationSteps.length;
    }
    
    getBobHadamardState(inputBits, isPreMeasurement = false) {
        // This represents the state after Bob's Hadamard but before measurement collapse
        if (isPreMeasurement) {
            // Show intermediate superposition states before measurement
            switch (inputBits) {
                case '00': return { '00': 0.7, '01': 0.1, '10': 0.1, '11': 0.1 };
                case '01': return { '01': 0.7, '00': 0.1, '10': 0.1, '11': 0.1 };
                case '10': return { '10': 0.7, '00': 0.1, '01': 0.1, '11': 0.1 };
                case '11': return { '11': 0.7, '00': 0.1, '01': 0.1, '10': 0.1 };
                default: return { '00': 0.7, '01': 0.1, '10': 0.1, '11': 0.1 };
            }
        }
        // Final collapsed state
        const finalState = {};
        finalState[inputBits] = 1.0;
        return finalState;
    }
    
    prepareCustomSteps() {
        const gates = this.customGates || [];
        const initialState = {};
        initialState['0'.repeat(this.numQubits)] = 1.0;
        
        this.animationSteps = [
            {
                name: 'Initial State',
                description: `${this.numQubits} qubits initialized to |${'0'.repeat(this.numQubits)}⟩`,
                quantumState: initialState,
                qubits: this.numQubits
            }
        ];
        
        // Add step for each gate
        gates.forEach((gate, index) => {
            const stepState = this.calculateGateEffect(gate, index);
            this.animationSteps.push({
                name: `Gate ${index + 1}: ${gate.gate.toUpperCase()}`,
                description: this.getGateDescription(gate),
                quantumState: stepState,
                qubits: this.numQubits,
                gate: gate
            });
        });
        
        // Add measurement step
        if (gates.length > 0) {
            const finalState = this.animationSteps[this.animationSteps.length - 1].quantumState;
            this.animationSteps.push({
                name: 'Measurement',
                description: 'Final measurement of all qubits',
                quantumState: finalState,
                qubits: this.numQubits
            });
        }
        
        this.totalSteps = this.animationSteps.length;
    }
    
    getEncodingDescription(inputBits) {
        switch (inputBits) {
            case '01': return 'X gate (bit flip)';
            case '10': return 'Z gate (phase flip)';
            case '11': return 'X and Z gates';
            default: return 'Identity (no operation)';
        }
    }
    
    getEncodedState(inputBits) {
        switch (inputBits) {
            case '00': return { '00': 0.5, '11': 0.5 }; // |Φ+⟩
            case '01': return { '01': 0.5, '10': 0.5 }; // |Ψ+⟩ 
            case '10': return { '00': 0.5, '11': -0.5 }; // |Φ-⟩
            case '11': return { '01': 0.5, '10': -0.5 }; // |Ψ-⟩
            default: return { '00': 0.5, '11': 0.5 };
        }
    }
    
    getBobCNOTState(inputBits) {
        switch (inputBits) {
            case '00': return { '00': 0.5, '10': 0.5 };
            case '01': return { '01': 0.5, '11': 0.5 };
            case '10': return { '00': 0.5, '10': -0.5 };
            case '11': return { '01': 0.5, '11': -0.5 };
            default: return { '00': 0.5, '10': 0.5 };
        }
    }
    
    getFinalDecodedState(inputBits) {
        const finalState = {};
        finalState[inputBits] = 1.0;
        return finalState;
    }
    
    calculateGateEffect(gate, gateIndex) {
        // This is a simplified quantum state calculation for visualization
        // In a real implementation, you'd use proper quantum state evolution
        const numStates = Math.pow(2, this.numQubits);
        const state = {};
        
        if (gate.gate === 'h' && gateIndex === 0) {
            // First Hadamard creates superposition
            for (let i = 0; i < numStates; i++) {
                const binary = i.toString(2).padStart(this.numQubits, '0');
                state[binary] = 1.0 / Math.sqrt(numStates);
            }
        } else if (gate.gate === 'x') {
            // X gate flips the target qubit
            const initialState = {};
            initialState['0'.repeat(this.numQubits)] = 1.0;
            const prevState = gateIndex === 0 ? initialState : 
                              this.animationSteps[gateIndex].quantumState;
            Object.entries(prevState).forEach(([stateKey, amplitude]) => {
                const bits = stateKey.split('');
                bits[gate.qubit] = bits[gate.qubit] === '0' ? '1' : '0';
                const newState = bits.join('');
                state[newState] = amplitude;
            });
        } else {
            // For other gates, use equal superposition for simplification
            const equalProb = 1.0 / numStates;
            for (let i = 0; i < numStates; i++) {
                const binary = i.toString(2).padStart(this.numQubits, '0');
                state[binary] = equalProb;
            }
        }
        
        return state;
    }
    
    getGateDescription(gate) {
        if (gate.gate === 'cx') {
            return `CNOT gate: control qubit ${gate.control}, target qubit ${gate.target}`;
        } else {
            return `${gate.gate.toUpperCase()} gate on qubit ${gate.qubit}`;
        }
    }
    
    async executeStepWithAnalysis(stepIndex) {
        if (!this.stepByStepMode || stepIndex >= this.animationSteps.length) return;
        
        const step = this.animationSteps[stepIndex];
        
        // Update probability visualization
        this.updateStepProbabilityAnalysis(step.quantumState, step.qubits);
        
        // Execute visual animation for the step
        await this.executeStepVisual(stepIndex);
        
        this.updateStatus(step.description);
    }
    
    updateStepProbabilityAnalysis(quantumState, numQubits) {
        // Convert quantum state amplitudes to probabilities
        const probabilities = {};
        Object.entries(quantumState).forEach(([state, amplitude]) => {
            probabilities[state] = Math.abs(amplitude) * Math.abs(amplitude);
        });
        
        // Create histogram showing all possible states
        this.createQuantumStateHistogram(probabilities, numQubits);
    }
    
    createQuantumStateHistogram(probabilities, numQubits) {
        const chartContainer = document.getElementById('probabilityChart');
        const totalShotsElement = document.getElementById('totalShots');
        const mostLikelyElement = document.getElementById('mostLikely');
        
        // Update info
        if (totalShotsElement) totalShotsElement.textContent = 'Analysis Mode';
        
        // Find most likely state
        let maxProb = 0;
        let mostLikely = '';
        Object.entries(probabilities).forEach(([state, prob]) => {
            if (prob > maxProb) {
                maxProb = prob;
                mostLikely = `|${state}⟩ (${(prob * 100).toFixed(1)}%)`;
            }
        });
        if (mostLikelyElement) mostLikelyElement.textContent = mostLikely;
        
        // Create histogram for all possible states
        chartContainer.innerHTML = '';
        const histogramContainer = document.createElement('div');
        histogramContainer.className = 'quantum-histogram';
        histogramContainer.setAttribute('data-qubits', numQubits);
        
        const numStates = Math.pow(2, numQubits);
        
        // Generate all possible states
        for (let i = 0; i < numStates; i++) {
            const stateString = i.toString(2).padStart(numQubits, '0');
            const probability = probabilities[stateString] || 0;
            
            const barItem = document.createElement('div');
            barItem.className = 'histogram-bar';
            
            const barLabel = document.createElement('div');
            barLabel.className = 'histogram-label';
            barLabel.textContent = `|${stateString}⟩`;
            
            const barContainer = document.createElement('div');
            barContainer.className = 'histogram-container';
            
            const barFill = document.createElement('div');
            barFill.className = 'histogram-fill';
            const percentage = probability * 100;
            const barHeight = Math.max(percentage * 2, percentage > 0 ? 4 : 2);
            barFill.style.height = `${Math.min(barHeight, 120)}px`;
            
            // Enhanced color coding
            if (percentage > 0) {
                const intensity = Math.min(percentage / 50, 1);
                barFill.style.background = `linear-gradient(to top, 
                    hsl(${240 + intensity * 60}, 70%, ${50 + intensity * 20}%) 0%, 
                    hsl(${240 + intensity * 60}, 80%, ${70 + intensity * 10}%) 100%)`;
                barFill.style.border = '1px solid rgba(102, 126, 234, 0.5)';
            } else {
                barFill.style.background = '#f1f3f4';
                barFill.style.border = '1px solid #e1e8ed';
            }
            
            const barValue = document.createElement('div');
            barValue.className = 'histogram-value';
            barValue.textContent = percentage > 0.01 ? `${percentage.toFixed(1)}%` : percentage > 0 ? '<0.1%' : '0%';
            
            barContainer.appendChild(barFill);
            barItem.appendChild(barLabel);
            barItem.appendChild(barContainer);
            barItem.appendChild(barValue);
            histogramContainer.appendChild(barItem);
            
            // Animate with staggered timing
            setTimeout(() => {
                barFill.classList.add('animate');
            }, i * 50);
        }
        
        // Add step analysis info
        const stepInfo = document.createElement('div');
        stepInfo.className = 'step-analysis-info';
        
        const stepHeader = document.createElement('div');
        stepHeader.className = 'step-analysis-header';
        
        const stepTitle = document.createElement('div');
        stepTitle.className = 'step-analysis-title';
        stepTitle.textContent = this.animationSteps[this.currentStep]?.name || 'Quantum State Analysis';
        
        const stepMode = document.createElement('div');
        stepMode.className = 'step-analysis-mode';
        stepMode.textContent = `${this.mode.toUpperCase()} MODE`;
        
        const quantumInfo = document.createElement('div');
        quantumInfo.className = 'step-quantum-info';
        
        const qubitCount = document.createElement('div');
        qubitCount.className = 'quantum-info-item';
        qubitCount.innerHTML = `<div class="quantum-info-label">Qubits</div><div class="quantum-info-value">${numQubits}</div>`;
        
        const stateCount = document.createElement('div');
        stateCount.className = 'quantum-info-item';
        stateCount.innerHTML = `<div class="quantum-info-label">States</div><div class="quantum-info-value">${numStates}</div>`;
        
        stepHeader.appendChild(stepTitle);
        stepHeader.appendChild(stepMode);
        quantumInfo.appendChild(qubitCount);
        quantumInfo.appendChild(stateCount);
        stepInfo.appendChild(stepHeader);
        stepInfo.appendChild(quantumInfo);
        
        chartContainer.appendChild(histogramContainer);
        chartContainer.appendChild(stepInfo);
    }
    
    clearProbabilityAnalysis() {
        const chartContainer = document.getElementById('probabilityChart');
        chartContainer.innerHTML = `
            <div class="chart-placeholder">
                <div class="placeholder-icon">📊</div>
                <p>Run a simulation to see probability distributions</p>
            </div>
        `;
        
        const totalShotsElement = document.getElementById('totalShots');
        const mostLikelyElement = document.getElementById('mostLikely');
        if (totalShotsElement) totalShotsElement.textContent = '-';
        if (mostLikelyElement) mostLikelyElement.textContent = '-';
    }
    
    async executeStepVisual(stepIndex) {
        if (stepIndex >= this.animationSteps.length) return;
        
        // Reset to initial state first
        this.resetToInitialState();
        
        if (this.mode === 'superdense') {
            await this.executeSuperdenseStep(stepIndex);
        } else if (this.mode === 'custom') {
            await this.executeCustomStep(stepIndex);
        }
    }
    
    async executeSuperdenseStep(stepIndex) {
        const inputBits = document.getElementById('bitsSelect')?.value || '00';
        const step = this.animationSteps[stepIndex];
        
        // Save current step state for analysis
        this.saveStepState(stepIndex, step);
        
        // Execute visual animations progressively up to current step
        for (let i = 1; i <= stepIndex; i++) {
            const currentStep = this.animationSteps[i];
            
            switch (currentStep.stepType) {
                case 'hadamard':
                    await this.executeHadamardStep();
                    break;
                    
                case 'bell_pair':
                    await this.executeBellPairStep();
                    break;
                    
                case 'encoding':
                    await this.executeEncodingStep(inputBits);
                    break;
                    
                case 'bob_cnot':
                    await this.executeBobCNOTStep();
                    break;
                    
                case 'bob_hadamard':
                    await this.executeBobHadamardStep();
                    break;
                    
                case 'measurement':
                    await this.executeMeasurementStep();
                    break;
            }
        }
    }
    
    saveStepState(stepIndex, step) {
        // Save the current step state for probability analysis and replay
        if (!this.stepStates) {
            this.stepStates = [];
        }
        
        // Capture complete circuit state
        const circuitState = {
            step: stepIndex,
            name: step.name,
            description: step.description,
            quantumState: { ...step.quantumState },
            qubits: step.qubits,
            timestamp: Date.now(),
            gatePosition: step.gatePosition,
            stepType: step.stepType,
            // Capture visual state
            qubitPositions: this.captureQubitPositions(),
            activeGates: this.captureActiveGates(),
            visualEffects: this.captureVisualEffects()
        };
        
        // Save state for efficient navigation
        this.savedStates.set(stepIndex, circuitState);
        this.stepStates[stepIndex] = circuitState;
        
        // Update probability analysis with saved state
        this.updateStepProbabilityAnalysis(step.quantumState, step.qubits);
    }
    
    captureQubitPositions() {
        const positions = {};
        for (let i = 0; i < this.numQubits; i++) {
            const qubit = document.getElementById(`qubit-${i}`);
            if (qubit) {
                positions[i] = {
                    x: parseFloat(qubit.getAttribute('cx')),
                    y: parseFloat(qubit.getAttribute('cy')),
                    classes: Array.from(qubit.classList),
                    style: qubit.getAttribute('style') || ''
                };
            }
        }
        return positions;
    }
    
    captureActiveGates() {
        const activeGates = [];
        const gates = this.svg.querySelectorAll('.gate, .cnot-target, .control-dot, .measurement');
        gates.forEach(gate => {
            if (gate.classList.contains('gate-active') || gate.parentElement?.classList.contains('gate-active')) {
                activeGates.push(gate.id || gate.parentElement?.id);
            }
        });
        return activeGates;
    }
    
    captureVisualEffects() {
        const effects = {
            entanglementConnection: !!document.getElementById('entanglement-connection'),
            trails: this.svg.querySelectorAll('.qubit-trail').length,
            measurements: this.svg.querySelectorAll('.measuring').length
        };
        return effects;
    }
    
    async restoreStepState(stepIndex) {
        const savedState = this.savedStates.get(stepIndex);
        if (!savedState) {
            // If no saved state, execute and save this step
            await this.executeAndSaveStep(stepIndex);
            return;
        }
        
        // Clear current visual effects
        this.clearCurrentStepEffects();
        
        // Restore qubit positions instantly
        this.restoreQubitPositions(savedState.qubitPositions);
        
        // Restore visual effects
        this.restoreVisualEffects(savedState.visualEffects);
        
        // Update status and probability analysis
        this.updateStatus(savedState.description);
        this.updateStepProbabilityAnalysis(savedState.quantumState, savedState.qubits);
    }
    
    restoreQubitPositions(positions) {
        Object.entries(positions).forEach(([qubitId, state]) => {
            const qubit = document.getElementById(`qubit-${qubitId}`);
            if (qubit) {
                qubit.setAttribute('cx', state.x);
                qubit.setAttribute('cy', state.y);
                
                // Restore classes
                qubit.className = 'qubit';
                state.classes.forEach(cls => {
                    if (cls !== 'qubit') {
                        qubit.classList.add(cls);
                    }
                });
                
                // Restore style
                if (state.style) {
                    qubit.setAttribute('style', state.style);
                }
            }
        });
    }
    
    restoreVisualEffects(effects) {
        // Clear existing effects
        this.hideEntanglementConnection();
        this.svg.querySelectorAll('.qubit-trail').forEach(trail => trail.remove());
        
        // Restore entanglement connection if needed
        if (effects.entanglementConnection) {
            this.showEntanglementConnection();
        }
    }
    
    async executeNewStep(stepIndex) {
        // Execute only the current step without repeating previous ones
        const step = this.animationSteps[stepIndex];
        if (!step) return;
        
        if (this.mode === 'superdense') {
            await this.executeNewSuperdenseStep(stepIndex);
        } else if (this.mode === 'custom') {
            await this.executeNewCustomStep(stepIndex);
        }
        
        // Save the new state
        this.saveStepState(stepIndex, step);
    }
    
    async executeNewSuperdenseStep(stepIndex) {
        const step = this.animationSteps[stepIndex];
        const inputBits = document.getElementById('bitsSelect')?.value || '00';
        
        switch (step.stepType) {
            case 'hadamard':
                await this.executeHadamardStepDirect();
                break;
                
            case 'bell_pair':
                await this.executeBellPairStepDirect();
                break;
                
            case 'encoding':
                await this.executeEncodingStepDirect(inputBits);
                break;
                
            case 'bob_cnot':
                await this.executeBobCNOTStepDirect();
                break;
                
            case 'bob_hadamard':
                await this.executeBobHadamardStepDirect();
                break;
                
            case 'measurement':
                await this.executeMeasurementStepDirect();
                break;
        }
    }
    
    // Direct step execution methods (only move forward from current position)
    async executeHadamardStepDirect() {
        const qubit0 = document.getElementById('qubit-0');
        if (qubit0) {
            const currentX = parseFloat(qubit0.getAttribute('cx'));
            const targetX = this.gatePositions[0];
            
            if (targetX > currentX) {
                await this.moveQubitSmoothly(0, targetX);
            }
            await this.activateGateWithEffect('hadamard-gate');
            
            if (qubit0) {
                qubit0.classList.add('superposition-state');
            }
        }
    }
    
    async executeBellPairStepDirect() {
        const qubit0 = document.getElementById('qubit-0');
        const qubit1 = document.getElementById('qubit-1');
        const targetX = this.gatePositions[1];
        
        const movements = [];
        if (qubit0) {
            const currentX0 = parseFloat(qubit0.getAttribute('cx'));
            if (targetX > currentX0) {
                movements.push(this.moveQubitSmoothly(0, targetX));
            }
        }
        if (qubit1) {
            const currentX1 = parseFloat(qubit1.getAttribute('cx'));
            if (targetX > currentX1) {
                movements.push(this.moveQubitSmoothly(1, targetX));
            }
        }
        
        if (movements.length > 0) {
            await Promise.all(movements);
        }
        
        await this.activateGateWithEffect('bell-cnot');
        
        if (qubit0 && qubit1) {
            qubit0.classList.add('entangled');
            qubit1.classList.add('entangled');
            this.showEntanglementConnection();
        }
    }
    
    async executeEncodingStepDirect(inputBits) {
        const qubit0 = document.getElementById('qubit-0');
        const qubit1 = document.getElementById('qubit-1');
        const encodingPosition = this.gatePositions[2];
        
        // Move qubit 0 if needed
        if (qubit0) {
            const currentX0 = parseFloat(qubit0.getAttribute('cx'));
            if (encodingPosition > currentX0) {
                await this.moveQubitSmoothly(0, encodingPosition);
            }
        }
        
        // Apply appropriate encoding
        switch (inputBits) {
            case '01':
                await this.activateGateWithEffect('encoding-x-gate');
                break;
            case '10':
                await this.activateGateWithEffect('encoding-z-gate');
                break;
            case '11':
                await this.activateGateWithEffect('encoding-x-gate');
                const secondPos = encodingPosition + 40;
                if (qubit0) {
                    await this.moveQubitSmoothly(0, secondPos);
                }
                await this.activateGateWithEffect('encoding-z-gate');
                break;
            default:
                await this.delay(300);
        }
        
        // Move qubit 1 to same position
        if (qubit1) {
            const targetPos = inputBits === '11' ? encodingPosition + 40 : encodingPosition;
            const currentX1 = parseFloat(qubit1.getAttribute('cx'));
            if (targetPos > currentX1) {
                await this.moveQubitSmoothly(1, targetPos);
            }
        }
    }
    
    async executeBobCNOTStepDirect() {
        const qubit0 = document.getElementById('qubit-0');
        const qubit1 = document.getElementById('qubit-1');
        const targetX = this.gatePositions[4];
        
        const movements = [];
        if (qubit0) {
            const currentX0 = parseFloat(qubit0.getAttribute('cx'));
            if (targetX > currentX0) {
                movements.push(this.moveQubitSmoothly(0, targetX));
            }
        }
        if (qubit1) {
            const currentX1 = parseFloat(qubit1.getAttribute('cx'));
            if (targetX > currentX1) {
                movements.push(this.moveQubitSmoothly(1, targetX));
            }
        }
        
        if (movements.length > 0) {
            await Promise.all(movements);
        }
        
        await this.activateGateWithEffect('decode-cnot');
        
        if (qubit0 && qubit1) {
            qubit0.classList.remove('entangled');
            qubit1.classList.remove('entangled');
            this.hideEntanglementConnection();
        }
    }
    
    async executeBobHadamardStepDirect() {
        const qubit0 = document.getElementById('qubit-0');
        const qubit1 = document.getElementById('qubit-1');
        const targetX = this.gatePositions[5];
        
        if (qubit0) {
            const currentX0 = parseFloat(qubit0.getAttribute('cx'));
            if (targetX > currentX0) {
                await this.moveQubitSmoothly(0, targetX);
            }
        }
        
        await this.activateGateWithEffect('decode-hadamard');
        
        if (qubit1) {
            const currentX1 = parseFloat(qubit1.getAttribute('cx'));
            if (targetX > currentX1) {
                await this.moveQubitSmoothly(1, targetX);
            }
        }
        
        if (qubit0) {
            qubit0.classList.remove('superposition-state');
        }
    }
    
    async executeMeasurementStepDirect() {
        const qubit0 = document.getElementById('qubit-0');
        const qubit1 = document.getElementById('qubit-1');
        const targetX = this.gatePositions[6];
        
        const movements = [];
        if (qubit0) {
            const currentX0 = parseFloat(qubit0.getAttribute('cx'));
            if (targetX > currentX0) {
                movements.push(this.moveQubitSmoothly(0, targetX));
            }
        }
        if (qubit1) {
            const currentX1 = parseFloat(qubit1.getAttribute('cx'));
            if (targetX > currentX1) {
                movements.push(this.moveQubitSmoothly(1, targetX));
            }
        }
        
        if (movements.length > 0) {
            await Promise.all(movements);
        }
        
        await Promise.all([
            this.activateGateWithEffect('measure-0'),
            this.activateGateWithEffect('measure-1')
        ]);
        
        const qubits = [qubit0, qubit1];
        qubits.forEach(qubit => {
            if (qubit) {
                qubit.classList.add('measuring');
                setTimeout(() => {
                    qubit.classList.remove('measuring');
                    qubit.classList.add('measured');
                }, 1000);
            }
        });
    }
    
    async executeHadamardStep() {
        // Move qubit 0 to Hadamard gate position
        await this.moveQubitSmoothly(0, this.gatePositions[0]);
        await this.activateGateWithEffect('hadamard-gate');
        
        // Visual feedback: qubit changes to superposition state
        const qubit0 = document.getElementById('qubit-0');
        if (qubit0) {
            qubit0.classList.add('superposition-state');
        }
    }
    
    async executeBellPairStep() {
        // Move both qubits to CNOT position
        await Promise.all([
            this.moveQubitSmoothly(0, this.gatePositions[1]),
            this.moveQubitSmoothly(1, this.gatePositions[1])
        ]);
        await this.activateGateWithEffect('bell-cnot');
        
        // Visual feedback: both qubits become entangled
        const qubit0 = document.getElementById('qubit-0');
        const qubit1 = document.getElementById('qubit-1');
        if (qubit0 && qubit1) {
            qubit0.classList.add('entangled');
            qubit1.classList.add('entangled');
            this.showEntanglementConnection();
        }
    }
    
    async executeEncodingStep(inputBits) {
        const encodingPosition = this.gatePositions[2];
        
        // Move qubit 0 to encoding position
        await this.moveQubitSmoothly(0, encodingPosition);
        
        // Apply appropriate encoding based on input bits
        switch (inputBits) {
            case '01': // X gate
                await this.activateGateWithEffect('encoding-x-gate');
                break;
            case '10': // Z gate  
                await this.activateGateWithEffect('encoding-z-gate');
                break;
            case '11': // X and Z gates
                await this.activateGateWithEffect('encoding-x-gate');
                await this.moveQubitSmoothly(0, encodingPosition + 40);
                await this.activateGateWithEffect('encoding-z-gate');
                break;
            default: // Identity - just pass through
                await this.delay(300);
        }
        
        // Ensure qubit 1 moves to same position
        await this.moveQubitSmoothly(1, inputBits === '11' ? encodingPosition + 40 : encodingPosition);
    }
    
    async executeBobCNOTStep() {
        // Move qubits to Bob's CNOT position
        await Promise.all([
            this.moveQubitSmoothly(0, this.gatePositions[4]),
            this.moveQubitSmoothly(1, this.gatePositions[4])
        ]);
        await this.activateGateWithEffect('decode-cnot');
        
        // Visual feedback: start disentanglement
        const qubit0 = document.getElementById('qubit-0');
        const qubit1 = document.getElementById('qubit-1');
        if (qubit0 && qubit1) {
            qubit0.classList.remove('entangled');
            qubit1.classList.remove('entangled');
            this.hideEntanglementConnection();
        }
    }
    
    async executeBobHadamardStep() {
        // Move qubit 0 to Bob's Hadamard position
        await this.moveQubitSmoothly(0, this.gatePositions[5]);
        await this.activateGateWithEffect('decode-hadamard');
        
        // Move qubit 1 to same position
        await this.moveQubitSmoothly(1, this.gatePositions[5]);
        
        // Visual feedback: remove superposition
        const qubit0 = document.getElementById('qubit-0');
        if (qubit0) {
            qubit0.classList.remove('superposition-state');
        }
    }
    
    async executeMeasurementStep() {
        // Move qubits to measurement position
        await Promise.all([
            this.moveQubitSmoothly(0, this.gatePositions[6]),
            this.moveQubitSmoothly(1, this.gatePositions[6])
        ]);
        
        // Activate measurement gates
        await Promise.all([
            this.activateGateWithEffect('measure-0'),
            this.activateGateWithEffect('measure-1')
        ]);
        
        // Visual feedback: measurement collapse
        const qubits = [document.getElementById('qubit-0'), document.getElementById('qubit-1')];
        qubits.forEach(qubit => {
            if (qubit) {
                qubit.classList.add('measuring');
                setTimeout(() => {
                    qubit.classList.remove('measuring');
                    qubit.classList.add('measured');
                }, 1000);
            }
        });
    }
    
    async moveQubitSmoothly(qubitId, targetX) {
        const qubit = document.getElementById(`qubit-${qubitId}`);
        if (!qubit) return;
        
        return new Promise(resolve => {
            const currentX = parseFloat(qubit.getAttribute('cx'));
            
            // Only move forward along the circuit line
            if (targetX <= currentX) {
                resolve();
                return;
            }
            
            // Smooth animation with CSS transition
            qubit.style.transition = 'cx 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
            qubit.setAttribute('cx', targetX);
            
            // Add visual trail effect
            this.addQubitTrail(qubit, currentX, targetX);
            
            setTimeout(() => {
                qubit.style.transition = '';
                resolve();
            }, 800);
        });
    }
    
    async activateGateWithEffect(gateId) {
        return new Promise(resolve => {
            const gate = document.getElementById(gateId);
            if (gate) {
                gate.classList.add('gate-active');
                
                // Add pulsing effect
                gate.style.animation = 'gateActivation 0.8s ease-in-out';
                
                setTimeout(() => {
                    gate.classList.remove('gate-active');
                    gate.style.animation = '';
                    resolve();
                }, 800);
            } else {
                resolve();
            }
        });
    }
    
    addQubitTrail(qubit, startX, endX) {
        // Create visual trail effect as qubit moves
        const trail = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        trail.setAttribute('x1', startX);
        trail.setAttribute('x2', endX);
        trail.setAttribute('y1', qubit.getAttribute('cy'));
        trail.setAttribute('y2', qubit.getAttribute('cy'));
        
        // Make trail more visible based on qubit color
        const qubitColor = qubit.getAttribute('fill') || (qubit.classList.contains('qubit-0') ? '#667eea' : '#f093fb');
        trail.setAttribute('stroke', qubitColor);
        trail.setAttribute('stroke-width', '4');
        trail.setAttribute('opacity', '0.6');
        trail.classList.add('qubit-trail');
        
        // Add pulsing effect
        trail.style.animation = 'trailPulse 0.8s ease-out';
        
        this.svg.appendChild(trail);
        
        // Remove trail after animation
        setTimeout(() => {
            if (trail.parentNode) {
                trail.parentNode.removeChild(trail);
            }
        }, 1200);
    }
    
    showEntanglementConnection() {
        const qubit0 = document.getElementById('qubit-0');
        const qubit1 = document.getElementById('qubit-1');
        
        if (qubit0 && qubit1) {
            const connection = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            connection.id = 'entanglement-connection';
            connection.setAttribute('x1', qubit0.getAttribute('cx'));
            connection.setAttribute('x2', qubit1.getAttribute('cx'));
            connection.setAttribute('y1', qubit0.getAttribute('cy'));
            connection.setAttribute('y2', qubit1.getAttribute('cy'));
            connection.setAttribute('stroke', '#11998e');
            connection.setAttribute('stroke-width', '2');
            connection.setAttribute('stroke-dasharray', '5,5');
            connection.classList.add('entanglement-line');
            
            this.svg.appendChild(connection);
        }
    }
    
    addText(text, x, y, className) {
        const textElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        textElement.setAttribute('x', x);
        textElement.setAttribute('y', y);
        textElement.textContent = text;
        textElement.classList.add(className);
        textElement.id = className.includes('encoding') ? 'encoding-identity' : `text-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
        
        // Set text attributes based on class
        if (className.includes('label')) {
            textElement.setAttribute('text-anchor', 'middle');
            textElement.setAttribute('dominant-baseline', 'central');
        }
        
        this.svg.appendChild(textElement);
        return textElement;
    }
    
    drawQubit(qubitId, x, y, id) {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', x);
        circle.setAttribute('cy', y);
        circle.setAttribute('r', 12);
        circle.classList.add('qubit');
        circle.id = id;
        
        // Set initial qubit color based on ID
        if (id.includes('0')) {
            circle.classList.add('qubit-0');
        } else if (id.includes('1')) {
            circle.classList.add('qubit-1');
        }
        
        this.svg.appendChild(circle);
        return circle;
    }
    
    updateStatus(message) {
        const statusElement = document.getElementById('circuitStatus');
        if (statusElement) {
            statusElement.textContent = message;
            
            // Add quantum state indicator if in step-by-step mode
            if (this.stepByStepMode && this.animationSteps[this.currentStep]) {
                const step = this.animationSteps[this.currentStep];
                const indicator = document.createElement('div');
                indicator.className = 'quantum-state-indicator';
                indicator.textContent = `${step.name} (Step ${this.currentStep + 1}/${this.totalSteps})`;
                
                // Remove existing indicator
                const existingIndicator = statusElement.parentElement.querySelector('.quantum-state-indicator');
                if (existingIndicator) {
                    existingIndicator.remove();
                }
                
                statusElement.parentElement.appendChild(indicator);
            }
        }
    }
    
    // Enhanced animation methods
    async delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    async activateGate(gateId) {
        // Legacy method - redirect to enhanced version
        return this.activateGateWithEffect(gateId);
    }
    
    showEntanglement() {
        // Legacy method - redirect to enhanced version
        this.showEntanglementConnection();
    }
    
    async executeAliceEncodingStep(inputBits) {
        // Remove any existing encoding gates
        const existingGates = this.svg.querySelectorAll('.encoding-gate');
        existingGates.forEach(gate => gate.remove());
        
        const encodingPosition = this.gatePositions[2];
        
        if (inputBits === '01') {
            this.drawGate('X', encodingPosition, this.qubitY[0], 'encoding-x-gate');
            document.getElementById('encoding-x-gate').classList.add('encoding-gate');
            await this.moveQubitProgressive(0, encodingPosition);
            await this.activateGate('encoding-x-gate');
        } else if (inputBits === '10') {
            this.drawGate('Z', encodingPosition, this.qubitY[0], 'encoding-z-gate');
            document.getElementById('encoding-z-gate').classList.add('encoding-gate');
            await this.moveQubitProgressive(0, encodingPosition);
            await this.activateGate('encoding-z-gate');
        } else if (inputBits === '11') {
            this.drawGate('X', encodingPosition, this.qubitY[0], 'encoding-x-gate');
            this.drawGate('Z', encodingPosition + 30, this.qubitY[0], 'encoding-z-gate');
            document.getElementById('encoding-x-gate').classList.add('encoding-gate');
            document.getElementById('encoding-z-gate').classList.add('encoding-gate');
            await this.moveQubitProgressive(0, encodingPosition);
            await this.activateGate('encoding-x-gate');
            await this.moveQubitProgressive(0, encodingPosition + 30);
            await this.activateGate('encoding-z-gate');
        } else {
            // For '00', just move through the position
            await this.moveQubitProgressive(0, encodingPosition);
        }
        
        // Ensure qubit 1 also moves to the same x-position
        await this.moveQubitProgressive(1, inputBits === '11' ? encodingPosition + 30 : encodingPosition);
    }
    
    removeStepState(stepIndex) {
        // Remove the step state from saved states
        this.savedStates.delete(stepIndex);
        
        // Remove from stepStates array
        if (this.stepStates && this.stepStates[stepIndex]) {
            delete this.stepStates[stepIndex];
        }
        
        // Clear any visual effects for steps beyond current
        if (stepIndex === this.currentStep) {
            this.clearCurrentStepEffects();
        }
    }
    
    clearCurrentStepEffects() {
        // Clear entanglement connections
        this.hideEntanglementConnection();
        
        // Clear visual trails
        this.svg.querySelectorAll('.qubit-trail').forEach(trail => trail.remove());
        
        // Reset qubit classes to remove temporary states
        this.svg.querySelectorAll('.qubit').forEach(qubit => {
            // Keep base classes but remove state-specific ones
            const baseClasses = ['qubit'];
            if (qubit.id.includes('0')) baseClasses.push('qubit-0');
            if (qubit.id.includes('1')) baseClasses.push('qubit-1');
            
            qubit.className = baseClasses.join(' ');
        });
        
        // Clear any active gate highlights
        this.svg.querySelectorAll('.gate-active').forEach(gate => {
            gate.classList.remove('gate-active');
        });
    }
    
    async executeAndSaveStep(stepIndex) {
        // Execute the step and immediately save its state
        const step = this.animationSteps[stepIndex];
        if (!step) return;
        
        // Execute the step animation
        if (this.mode === 'superdense') {
            await this.executeSuperdenseStepProgressive(stepIndex);
        } else if (this.mode === 'custom') {
            await this.executeCustomStepProgressive(stepIndex);
        }
        
        // Save the state after execution
        this.saveStepState(stepIndex, step);
    }
    
    async executeSuperdenseStepProgressive(stepIndex) {
        const step = this.animationSteps[stepIndex];
        const inputBits = document.getElementById('bitsSelect')?.value || '00';
        
        // Get previous step position for qubits
        const prevStepIndex = stepIndex - 1;
        let startPositions = { 0: 50, 1: 50 }; // Default start positions
        
        if (prevStepIndex >= 0 && this.savedStates.has(prevStepIndex)) {
            const prevState = this.savedStates.get(prevStepIndex);
            if (prevState.qubitPositions) {
                startPositions = {
                    0: prevState.qubitPositions[0]?.x || 50,
                    1: prevState.qubitPositions[1]?.x || 50
                };
            }
        }
        
        // Execute only the current step based on its type
        switch (step.stepType) {
            case 'initial':
                // Reset qubits to initial positions
                await this.resetQubitToPosition(0, 50);
                await this.resetQubitToPosition(1, 50);
                break;
                
            case 'hadamard':
                await this.executeHadamardFromPosition(startPositions[0]);
                break;
                
            case 'bell_pair':
                await this.executeBellPairFromPosition(startPositions);
                break;
                
            case 'encoding':
                await this.executeEncodingFromPosition(startPositions, inputBits);
                break;
                
            case 'bob_cnot':
                await this.executeBobCNOTFromPosition(startPositions);
                break;
                
            case 'bob_hadamard':
                await this.executeBobHadamardFromPosition(startPositions);
                break;
                
            case 'measurement':
                await this.executeMeasurementFromPosition(startPositions);
                break;
        }
    }
    
    async resetQubitToPosition(qubitId, x) {
        const qubit = document.getElementById(`qubit-${qubitId}`);
        if (qubit) {
            // Reset position and classes
            qubit.setAttribute('cx', x);
            qubit.className = 'qubit';
            if (qubitId === 0) qubit.classList.add('qubit-0');
            if (qubitId === 1) qubit.classList.add('qubit-1');
        }
    }
    
    async executeHadamardFromPosition(startX) {
        const targetX = this.gatePositions[0];
        await this.moveQubitFromTo(0, startX, targetX);
        await this.activateGateWithEffect('hadamard-gate');
        
        const qubit0 = document.getElementById('qubit-0');
        if (qubit0) {
            qubit0.classList.add('superposition-state');
        }
    }
    
    async executeBellPairFromPosition(startPositions) {
        const targetX = this.gatePositions[1];
        
        // Move both qubits to CNOT position
        await Promise.all([
            this.moveQubitFromTo(0, startPositions[0], targetX),
            this.moveQubitFromTo(1, startPositions[1], targetX)
        ]);
        
        await this.activateGateWithEffect('bell-cnot');
        
        // Add entanglement effects
        const qubit0 = document.getElementById('qubit-0');
        const qubit1 = document.getElementById('qubit-1');
        if (qubit0 && qubit1) {
            qubit0.classList.add('entangled');
            qubit1.classList.add('entangled');
            this.showEntanglementConnection();
        }
    }
    
    async executeEncodingFromPosition(startPositions, inputBits) {
        const encodingPosition = this.gatePositions[2];
        
        // Move qubit 0 to encoding position
        await this.moveQubitFromTo(0, startPositions[0], encodingPosition);
        
        // Apply encoding based on input bits
        switch (inputBits) {
            case '01': // X gate
                await this.activateGateWithEffect('encoding-x-gate');
                break;
            case '10': // Z gate
                await this.activateGateWithEffect('encoding-z-gate');
                break;
            case '11': // X and Z gates
                await this.activateGateWithEffect('encoding-x-gate');
                const secondPos = encodingPosition + 40;
                await this.moveQubitFromTo(0, encodingPosition, secondPos);
                await this.activateGateWithEffect('encoding-z-gate');
                break;
            default: // Identity
                await this.delay(300);
        }
        
        // Move qubit 1 to same final position
        const finalPos = inputBits === '11' ? encodingPosition + 40 : encodingPosition;
        await this.moveQubitFromTo(1, startPositions[1], finalPos);
    }
    
    async executeBobCNOTFromPosition(startPositions) {
        const targetX = this.gatePositions[4];
        
        // Move both qubits to Bob's CNOT position
        await Promise.all([
            this.moveQubitFromTo(0, startPositions[0], targetX),
            this.moveQubitFromTo(1, startPositions[1], targetX)
        ]);
        
        await this.activateGateWithEffect('decode-cnot');
        
        // Remove entanglement effects
        const qubit0 = document.getElementById('qubit-0');
        const qubit1 = document.getElementById('qubit-1');
        if (qubit0 && qubit1) {
            qubit0.classList.remove('entangled');
            qubit1.classList.remove('entangled');
            this.hideEntanglementConnection();
        }
    }
    
    async executeBobHadamardFromPosition(startPositions) {
        const targetX = this.gatePositions[5];
        
        // Move qubit 0 to Hadamard position
        await this.moveQubitFromTo(0, startPositions[0], targetX);
        await this.activateGateWithEffect('decode-hadamard');
        
        // Move qubit 1 to same position
        await this.moveQubitFromTo(1, startPositions[1], targetX);
        
        // Remove superposition state
        const qubit0 = document.getElementById('qubit-0');
        if (qubit0) {
            qubit0.classList.remove('superposition-state');
        }
    }
    
    async executeMeasurementFromPosition(startPositions) {
        const targetX = this.gatePositions[6];
        
        // Move both qubits to measurement position
        await Promise.all([
            this.moveQubitFromTo(0, startPositions[0], targetX),
            this.moveQubitFromTo(1, startPositions[1], targetX)
        ]);
        
        // Activate measurement gates
        await Promise.all([
            this.activateGateWithEffect('measure-0'),
            this.activateGateWithEffect('measure-1')
        ]);
        
        // Add measurement effects
        const qubits = [document.getElementById('qubit-0'), document.getElementById('qubit-1')];
        qubits.forEach(qubit => {
            if (qubit) {
                qubit.classList.add('measuring');
                setTimeout(() => {
                    qubit.classList.remove('measuring');
                    qubit.classList.add('measured');
                }, 1000);
            }
        });
    }
    
    async moveQubitFromTo(qubitId, fromX, toX) {
        const qubit = document.getElementById(`qubit-${qubitId}`);
        if (!qubit) return;
        
        // Set initial position
        qubit.setAttribute('cx', fromX);
        
        return new Promise(resolve => {
            // Only move if there's actual distance to cover
            if (Math.abs(toX - fromX) < 1) {
                resolve();
                return;
            }
            
            // Smooth animation
            qubit.style.transition = 'cx 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
            qubit.setAttribute('cx', toX);
            
            // Add visual trail
            this.addQubitTrail(qubit, fromX, toX);
            
            setTimeout(() => {
                qubit.style.transition = '';
                resolve();
            }, 800);
        });
    }
    
    async executeCustomStepProgressive(stepIndex) {
        if (!this.customGates || stepIndex === 0) {
            // Initial state - reset all qubits to start position
            for (let i = 0; i < this.numQubits; i++) {
                await this.resetQubitToPosition(i, 70);
            }
            return;
        }
        
        // Get previous step position for qubits
        const prevStepIndex = stepIndex - 1;
        let startPositions = {};
        
        // Initialize start positions
        for (let i = 0; i < this.numQubits; i++) {
            startPositions[i] = 70; // Default start position
        }
        
        if (prevStepIndex >= 0 && this.savedStates.has(prevStepIndex)) {
            const prevState = this.savedStates.get(prevStepIndex);
            if (prevState.qubitPositions) {
                for (let i = 0; i < this.numQubits; i++) {
                    startPositions[i] = prevState.qubitPositions[i]?.x || 70;
                }
            }
        }
        
        // Execute only the gate at this step
        const gateIndex = stepIndex - 1; // Subtract 1 for initial state
        const gate = this.customGates[gateIndex];
        
        if (!gate) return;
        
        const baseX = 120;
        const spacing = 80;
        const targetX = baseX + (gateIndex * spacing);
        
        if (gate.gate === 'cx') {
            // Move both qubits to CNOT position
            await Promise.all([
                this.moveQubitFromTo(gate.control, startPositions[gate.control], targetX),
                this.moveQubitFromTo(gate.target, startPositions[gate.target], targetX)
            ]);
            
            // Show entanglement effect
            const controlQubit = document.getElementById(`qubit-${gate.control}`);
            const targetQubit = document.getElementById(`qubit-${gate.target}`);
            if (controlQubit && targetQubit) {
                controlQubit.classList.add('entangled');
                targetQubit.classList.add('entangled');
            }
        } else {
            // Single qubit gate
            await this.moveQubitFromTo(gate.qubit, startPositions[gate.qubit], targetX);
        }
        
        // Activate gate if it exists in DOM
        const gateElement = document.getElementById(`custom-gate-${gate.id}`);
        if (gateElement) {
            await this.activateGateElement(gateElement);
        }
    }
    
    async executeCustomStep(stepIndex) {
        if (!this.customGates || stepIndex === 0) return;
        
        const gates = this.customGates.slice(0, stepIndex);
        const baseX = 120;
        const spacing = 80;
        
        // Execute gates progressively
        for (let i = 0; i < gates.length; i++) {
            const gate = gates[i];
            const targetX = baseX + (i * spacing);
            
            if (gate.gate === 'cx') {
                await Promise.all([
                    this.moveQubitProgressive(gate.control, targetX),
                    this.moveQubitProgressive(gate.target, targetX)
                ]);
                
                // Show entanglement effect
                const controlQubit = document.getElementById(`qubit-${gate.control}`);
                const targetQubit = document.getElementById(`qubit-${gate.target}`);
                if (controlQubit && targetQubit) {
                    controlQubit.classList.add('entangled');
                    targetQubit.classList.add('entangled');
                }
            } else {
                await this.moveQubitProgressive(gate.qubit, targetX);
            }
            
            // Activate gate if it exists in DOM
            const gateElement = document.getElementById(`custom-gate-${gate.id}`);
            if (gateElement) {
                await this.activateGateElement(gateElement);
            }
        }
    }
    
    async moveQubitProgressive(qubitId, targetX) {
        const qubit = document.getElementById(`qubit-${qubitId}`);
        if (!qubit) return;
        
        const fromX = parseFloat(qubit.getAttribute('cx'));
        return this.moveQubitFromTo(qubitId, fromX, targetX);
    }
    
    async resetQubitToPosition(qubitId, targetX) {
        const qubit = document.getElementById(`qubit-${qubitId}`);
        if (!qubit) return;
        
        const fromX = parseFloat(qubit.getAttribute('cx'));
        return this.moveQubitFromTo(qubitId, fromX, targetX);
    }
    
    async activateGateWithEffect(effect) {
        const gate = document.querySelector(`.gate[data-effect="${effect}"]`);
        if (!gate) return;
        
        await this.activateGateElement(gate);
    }
    
    async activateGateElement(gate) {
        gate.classList.add('active');
        await new Promise(resolve => setTimeout(resolve, 1000));
        gate.classList.remove('active');
    }
    
    addQubitTrail(qubit, fromX, toX) {
        const trail = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        trail.setAttribute('x1', fromX);
        trail.setAttribute('y1', qubit.getAttribute('cy'));
        trail.setAttribute('x2', toX);
        trail.setAttribute('y2', qubit.getAttribute('cy'));
        trail.classList.add('trail');
        qubit.parentNode.appendChild(trail);
        
        setTimeout(() => {
            trail.remove();
        }, 800);
    }
    
    hideEntanglementConnection() {
        const entanglementConnection = document.getElementById('entanglement-connection');
        if (entanglementConnection) {
            entanglementConnection.classList.remove('visible');
        }
    }
    
    updateStepIndicator() {
        const indicator = document.getElementById('stepIndicator');
        const progressBar = document.getElementById('stepProgressBar');
        
        if (indicator && this.animationSteps.length > 0) {
            indicator.textContent = `Step ${this.currentStep + 1} of ${this.totalSteps}: ${this.animationSteps[this.currentStep].name}`;
        }
        
        // Update progress bar
        if (progressBar && this.totalSteps > 0) {
            const progress = ((this.currentStep + 1) / this.totalSteps) * 100;
            progressBar.style.width = `${progress}%`;
        }
        
        // Update button states
        const prevButton = document.getElementById('prevStep');
        const nextButton = document.getElementById('nextStep');
        if (prevButton) prevButton.disabled = this.currentStep === 0;
        if (nextButton) nextButton.disabled = this.currentStep === this.totalSteps - 1;
        
        // Add visual feedback for current step
        if (prevButton) {
            prevButton.style.opacity = this.currentStep === 0 ? '0.5' : '1';
        }
        if (nextButton) {
            nextButton.style.opacity = this.currentStep === this.totalSteps - 1 ? '0.5' : '1';
        }
        
        // Highlight current step gate
        this.highlightCurrentStepGate();
    }
    
    highlightCurrentStepGate() {
        // Clear previous highlights
        this.svg.querySelectorAll('.current-step-highlight').forEach(el => {
            el.classList.remove('current-step-highlight');
        });
        
        // Highlight current step gate
        const currentStep = this.animationSteps[this.currentStep];
        if (currentStep && currentStep.gatePosition) {
            let gateSelector = '';
            
            switch (currentStep.stepType) {
                case 'hadamard':
                    gateSelector = '#hadamard-gate';
                    break;
                case 'bell_pair':
                    gateSelector = '#bell-cnot';
                    break;
                case 'encoding':
                    gateSelector = '.encoding-gate';
                    break;
                case 'bob_cnot':
                    gateSelector = '#decode-cnot';
                    break;
                case 'bob_hadamard':
                    gateSelector = '#decode-hadamard';
                    break;
                case 'measurement':
                    gateSelector = '#measure-0, #measure-1';
                    break;
            }
            
            if (gateSelector) {
                const gates = this.svg.querySelectorAll(gateSelector);
                gates.forEach(gate => {
                    gate.classList.add('current-step-highlight');
                });
            }
        }
    }
    
    resetToInitialState() {
        // Clear any existing qubits and reset to initial positions
        this.svg.querySelectorAll('.qubit').forEach(el => el.remove());
        this.svg.querySelectorAll('.gate-active').forEach(el => el.classList.remove('gate-active'));
        
        // Add initial qubits
        this.drawQubit(0, 50, this.qubitY[0], 'qubit-0');
        this.drawQubit(1, 50, this.qubitY[1], 'qubit-1');
        
        this.updateStatus(this.animationSteps[0].description);
    }
    
    async executeStep(stepIndex) {
        if (!this.stepByStepMode || stepIndex >= this.animationSteps.length) return;
        
        // Reset to step 0 first, then execute up to current step
        this.resetToInitialState();
        
        for (let i = 1; i <= stepIndex; i++) {
            await this.executeStepAction(i);
        }
        
        this.updateStatus(this.animationSteps[stepIndex].description);
    }
    
    async executeStepAction(stepIndex) {
        const qubit0 = this.svg.querySelector('#qubit-0');
        const qubit1 = this.svg.querySelector('#qubit-1');
        
        switch (stepIndex) {
            case 1: // Bell Pair Creation
                await this.animateGateOperation('hadamard-gate', qubit0, this.gatePositions[0]);
                await this.animateGateOperation('bell-cnot', [qubit0, qubit1], this.gatePositions[1]);
                break;
                
            case 2: // Alice Encoding
                const encoding = this.getCurrentEncoding();
                if (encoding.includes('X')) {
                    await this.animateGateOperation('encoding-x', qubit0, this.encodingGateX);
                }
                if (encoding.includes('Z')) {
                    await this.animateGateOperation('encoding-z', qubit0, this.encodingGateX + 40);
                }
                break;
                
            case 3: // Bob Decoding
                await this.animateGateOperation('decode-cnot', [qubit0, qubit1], this.gatePositions[4]);
                await this.animateGateOperation('decode-hadamard', qubit0, this.gatePositions[5]);
                break;
                
            case 4: // Measurement
                await this.animateGateOperation('measure-0', qubit0, this.gatePositions[6]);
                await this.animateGateOperation('measure-1', qubit1, this.gatePositions[6]);
                break;
        }
    }
    
    getCurrentEncoding() {
        const bitsSelect = document.getElementById('bitsSelect');
        const selectedBits = bitsSelect ? bitsSelect.value : '00';
        
        switch (selectedBits) {
            case '01': return 'X';
            case '10': return 'Z';
            case '11': return 'XZ';
            default: return '';
        }
    }
    
    async animateGateOperation(gateId, qubits, targetX) {
        return new Promise(resolve => {
            const gate = this.svg.querySelector(`#${gateId}`);
            if (gate) {
                gate.classList.add('gate-active');
            }
            
            // Move qubits through the gate
            const qubitArray = Array.isArray(qubits) ? qubits : [qubits];
            
            qubitArray.forEach(qubit => {
                if (qubit) {
                    const currentX = parseFloat(qubit.getAttribute('cx'));
                    qubit.style.transition = 'all 0.8s ease-in-out';
                    qubit.setAttribute('cx', targetX);
                }
            });
            
            setTimeout(() => {
                if (gate) {
                    gate.classList.remove('gate-active');
                }
                resolve();
            }, 800);
        });
    }
    
    resetAnimation() {
        this.currentStep = 0;
        this.svg.querySelectorAll('.qubit').forEach(el => el.remove());
        this.svg.querySelectorAll('.gate-active').forEach(el => el.classList.remove('gate-active'));
        
        // Redraw initial state
        this.drawQubit(0, 50, this.qubitY[0], 'qubit-0');
        this.drawQubit(1, 50, this.qubitY[1], 'qubit-1');
        
        this.updateStatus('Ready to simulate...');
    }

    setupDropZones() {
        // Enable drop functionality on the entire SVG for custom mode
        this.svg.addEventListener('dragover', (e) => {
            if (this.mode === 'custom') {
                e.preventDefault();
            }
        });
    }

    handleSVGDragOver(e) {
        e.preventDefault();
        e.target.style.fill = 'rgba(102, 126, 234, 0.3)';
        e.target.style.stroke = '#667eea';
    }

    handleSVGDragLeave(e) {
        e.target.style.fill = 'rgba(102, 126, 234, 0.1)';
        e.target.style.stroke = '#c3cfe2';
    }

    handleSVGDrop(e) {
        e.preventDefault();
        const gateType = e.dataTransfer.getData('text/plain');
        const qubit = parseInt(e.target.dataset.qubit);
        const position = parseInt(e.target.dataset.position);
        
        // Reset visual feedback
        e.target.style.fill = 'rgba(102, 126, 234, 0.1)';
        e.target.style.stroke = '#c3cfe2';
        
        this.addCustomGate(gateType, qubit, position);
    }

    addCustomGate(gateType, qubit, position) {
        // Remove existing gate at this position and qubit
        this.customGates = this.customGates.filter(g => 
            !(g.position === position && (g.qubit === qubit || g.control === qubit || g.target === qubit))
        );
        
        const gate = {
            id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            gate: gateType,
            position: position
        };
        
        if (gateType === 'cx') {
            gate.control = qubit;
            gate.target = qubit === 0 ? Math.min(1, this.numQubits - 1) : 0;
            // Ensure target is different from control
            if (gate.target === gate.control && this.numQubits > 1) {
                gate.target = gate.control === 0 ? 1 : 0;
            }
        } else {
            gate.qubit = qubit;
        }
        
        this.customGates.push(gate);
        this.customGates.sort((a, b) => a.position - b.position);
        
        this.redrawCustomCircuit();
        this.updateStatus(`Added ${gateType.toUpperCase()} gate to position ${position}`);
        
        // If step-by-step mode is active, update the steps
        if (this.stepByStepMode && this.mode === 'custom') {
            this.prepareCustomSteps();
            this.updateStepIndicator();
            // Reset to initial step to show updated circuit
            this.currentStep = 0;
            this.executeStepWithAnalysis(0);
        }
        
        // Sync with the circuit builder if available
        const simulator = window.quantumSimulator;
        if (simulator && simulator.customCircuitBuilder) {
            simulator.updateVisualizerWithCustomGates();
        }
    }

    switchMode(newMode, numQubits = 2) {
        this.mode = newMode;
        this.numQubits = numQubits;
        
        // Clear any existing step-by-step state
        this.stepByStepMode = false;
        this.currentStep = 0;
        this.animationSteps = [];
        
        // Reset step controls
        const stepToggle = document.getElementById('stepByStepToggle');
        const stepNavigation = document.getElementById('stepNavigation');
        if (stepToggle) stepToggle.checked = false;
        if (stepNavigation) stepNavigation.classList.add('hidden');
        
        if (newMode === 'custom') {
            this.customGates = [];
        }
        
        this.initializeSVG();
        this.drawBaseCircuit();
        this.clearProbabilityAnalysis();
        
        // Show/hide drop zones
        const dropZones = this.svg.querySelectorAll('.svg-drop-zone');
        dropZones.forEach(zone => {
            zone.style.display = newMode === 'custom' ? 'block' : 'none';
        });
        
        // Update status based on mode
        if (newMode === 'superdense') {
            this.updateStatus('Superdense Coding Mode - Select encoding and simulate');
        } else {
            this.updateStatus('Custom Circuit Mode - Drag gates to build your circuit');
        }
    }

    redrawCustomCircuit() {
        // Clear existing custom gates
        const existingGates = this.svg.querySelectorAll('.custom-gate-element');
        existingGates.forEach(gate => gate.remove());
        
        // Redraw all custom gates
        this.renderCustomGates();
    }

    renderCustomGates() {
        // Clear existing custom gates first
        const existingGates = this.svg.querySelectorAll('.custom-gate-element');
        existingGates.forEach(gate => gate.remove());
        
        // Render all custom gates with proper spacing
        this.customGates.forEach((gate, index) => {
            const x = 120 + (gate.position * 80); // Better spacing to match drop zones
            
            if (gate.gate === 'cx') {
                this.drawCNOTGate(x, this.qubitY[gate.control], this.qubitY[gate.target], `custom-gate-${gate.id}`);
                const gateElement = document.getElementById(`custom-gate-${gate.id}`);
                if (gateElement) {
                    gateElement.classList.add('custom-gate-element');
                }
            } else {
                const y = this.qubitY[gate.qubit];
                this.drawGate(gate.gate.toUpperCase(), x, y, `custom-gate-${gate.id}`);
                const gateElement = document.getElementById(`custom-gate-${gate.id}`);
                if (gateElement) {
                    gateElement.classList.add('custom-gate-element');
                }
            }
        });
    }

    drawQubitLine(qubitId, x1, x2, y) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('x2', x2);
        line.setAttribute('y1', y);
        line.setAttribute('y2', y);
        line.classList.add('qubit-line');
        line.id = `qubit-line-${qubitId}`;
        this.svg.appendChild(line);
    }

    drawClassicalLine(x1, x2, y) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('x2', x2);
        line.setAttribute('y1', y);
        line.setAttribute('y2', y);
        line.classList.add('classical-line');
        this.svg.appendChild(line);
    }

    drawGate(label, x, y, id) {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.id = id;
        
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', x - 25); // Slightly larger for better visibility
        rect.setAttribute('y', y - 25);
        rect.setAttribute('width', 50);
        rect.setAttribute('height', 50);
        rect.setAttribute('rx', 8);
        rect.classList.add('gate');
        
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', y);
        text.textContent = label;
        text.classList.add('gate-text');
        text.style.fontSize = '16px'; // Slightly larger text
        text.style.fontWeight = 'bold';
        
        group.appendChild(rect);
        group.appendChild(text);
        this.svg.appendChild(group);
    }

    drawCNOTGate(x, controlY, targetY, id) {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.id = id;
        
        // Control dot
        const controlDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        controlDot.setAttribute('cx', x);
        controlDot.setAttribute('cy', controlY);
        controlDot.setAttribute('r', 8); // Slightly larger
        controlDot.classList.add('control-dot');
        
        // Connecting line
        const connectLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        connectLine.setAttribute('x1', x);
        connectLine.setAttribute('x2', x);
        connectLine.setAttribute('y1', controlY);
        connectLine.setAttribute('y2', targetY);
        connectLine.classList.add('qubit-line');
        connectLine.style.strokeWidth = '3'; // Thicker line
        
        // Target circle
        const targetCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        targetCircle.setAttribute('cx', x);
        targetCircle.setAttribute('cy', targetY);
        targetCircle.setAttribute('r', 18); // Slightly larger
        targetCircle.classList.add('cnot-target');
        
        // Target cross
        const crossV = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        crossV.setAttribute('x1', x);
        crossV.setAttribute('x2', x);
        crossV.setAttribute('y1', targetY - 12);
        crossV.setAttribute('y2', targetY + 12);
        crossV.classList.add('cnot-target');
        crossV.style.strokeWidth = '3';
        
        const crossH = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        crossH.setAttribute('x1', x - 12);
        crossH.setAttribute('x2', x + 12);
        crossH.setAttribute('y1', targetY);
        crossH.setAttribute('y2', targetY);
        crossH.classList.add('cnot-target');
        crossH.style.strokeWidth = '3';
        
        group.appendChild(connectLine);
        group.appendChild(controlDot);
        group.appendChild(targetCircle);
        group.appendChild(crossV);
        group.appendChild(crossH);
        this.svg.appendChild(group);
    }

    drawMeasurement(x, y, id) {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.id = id;
        
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', x - 25);
        rect.setAttribute('y', y - 20);
        rect.setAttribute('width', 50);
        rect.setAttribute('height', 40);
        rect.setAttribute('rx', 5);
        rect.classList.add('measurement');
        
        // Measurement symbol (arc)
        const arc = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        arc.setAttribute('d', `M ${x-15} ${y+5} Q ${x} ${y-10} ${x+15} ${y+5}`);
        arc.setAttribute('stroke', 'white');
        arc.setAttribute('stroke-width', '2');
        arc.setAttribute('fill', 'none');
        
        // Arrow
        const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        arrow.setAttribute('x1', x);
        arrow.setAttribute('x2', x + 8);
        arrow.setAttribute('y1', y);
        arrow.setAttribute('y2', y - 8);
        arrow.setAttribute('stroke', 'white');
        arrow.setAttribute('stroke-width', '2');
        
        // Connection to classical line
        const classicalConnect = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        classicalConnect.setAttribute('x1', x);
        classicalConnect.setAttribute('x2', x);
        classicalConnect.setAttribute('y1', y + 20);
        classicalConnect.setAttribute('y2', y + 30);
        classicalConnect.classList.add('classical-line');
        
        group.appendChild(rect);
        group.appendChild(arc);
        group.appendChild(arrow);
        group.appendChild(classicalConnect);
        this.svg.appendChild(group);
    }

    drawBarrier(x) {
        const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line1.setAttribute('x1', x);
        line1.setAttribute('x2', x);
        line1.setAttribute('y1', this.qubitY[0] - 30);
        line1.setAttribute('y2', this.qubitY[1] + 30);
        line1.setAttribute('stroke', '#e74c3c');
        line1.setAttribute('stroke-width', '3');
        line1.setAttribute('stroke-dasharray', '5,5');
        line1.id = 'barrier';
        this.svg.appendChild(line1);
    }

    drawQubit(qubitId, x, y, className) {
        const qubit = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        qubit.setAttribute('cx', x);
        qubit.setAttribute('cy', y);
        qubit.setAttribute('r', 10); // Slightly larger for better visibility
        qubit.classList.add('qubit', className);
        qubit.id = `qubit-${qubitId}-ball`;
        
        // Add a subtle shadow for depth
        qubit.style.filter = 'drop-shadow(2px 2px 4px rgba(0,0,0,0.2))';
        
        this.svg.appendChild(qubit);
        return qubit;
    }

    addText(text, x, y, className) {
        const textElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        textElement.setAttribute('x', x);
        textElement.setAttribute('y', y);
        textElement.textContent = text;
        textElement.classList.add(className);
        textElement.style.fontSize = '14px';
        textElement.style.fill = '#2c3e50';
        textElement.style.fontWeight = '600';
        this.svg.appendChild(textElement);
    }

    // Animation methods
    async animateSuperdenseCoding(inputBits) {
        this.updateStatus('Starting Superdense Coding Protocol...');
        
        // Clear existing qubits and reset positions
        this.clearExistingQubits();
        
        // Initialize qubits at the starting position
        this.drawQubit(0, 50, this.qubitY[0], 'qubit-0');
        this.drawQubit(1, 50, this.qubitY[1], 'qubit-1');
        
        if (this.stepByStepMode) {
            // In step-by-step mode, don't auto-animate
            this.prepareStepByStepAnimation();
            return;
        }
        
        // Progressive animation - qubits move forward through each gate
        await this.animateBellPairCreationProgressive();
        await this.animateAliceEncodingProgressive(inputBits);
        await this.animateBobDecodingProgressive();
        await this.animateMeasurementProgressive();
        
        this.updateStatus('Superdense Coding Complete! Check results below.');
    }
    
    clearExistingQubits() {
        const existingQubits = this.svg.querySelectorAll('.qubit');
        existingQubits.forEach(qubit => qubit.remove());
    }
    
    async animateBellPairCreationProgressive() {
        this.updateStatus('Creating Bell pair entanglement...');
        
        // Move qubit 0 through Hadamard (position 0)
        await this.moveQubitProgressive(0, this.gatePositions[0]);
        await this.activateGate('hadamard-gate');
        
        // Move both qubits through CNOT (position 1)
        await Promise.all([
            this.moveQubitProgressive(0, this.gatePositions[1]),
            this.moveQubitProgressive(1, this.gatePositions[1])
        ]);
        await this.activateGate('bell-cnot');
        this.showEntanglement();
        
        await this.delay(500);
    }
    
    async animateAliceEncodingProgressive(inputBits) {
        this.updateStatus(`Alice encoding bits: ${inputBits}`);
        
        // Remove any existing encoding gates
        const existingGates = this.svg.querySelectorAll('.encoding-gate');
        existingGates.forEach(gate => gate.remove());
        
        // Move qubits to encoding position (position 2)
        const encodingPosition = this.gatePositions[2];
        
        if (inputBits === '01') {
            this.drawGate('X', encodingPosition, this.qubitY[0], 'encoding-x-gate');
            document.getElementById('encoding-x-gate').classList.add('encoding-gate');
            await this.moveQubitProgressive(0, encodingPosition);
            await this.activateGate('encoding-x-gate');
        } else if (inputBits === '10') {
            this.drawGate('Z', encodingPosition, this.qubitY[0], 'encoding-z-gate');
            document.getElementById('encoding-z-gate').classList.add('encoding-gate');
            await this.moveQubitProgressive(0, encodingPosition);
            await this.activateGate('encoding-z-gate');
        } else if (inputBits === '11') {
            this.drawGate('X', encodingPosition, this.qubitY[0], 'encoding-x-gate');
            this.drawGate('Z', encodingPosition + 30, this.qubitY[0], 'encoding-z-gate');
            document.getElementById('encoding-x-gate').classList.add('encoding-gate');
            document.getElementById('encoding-z-gate').classList.add('encoding-gate');
            await this.moveQubitProgressive(0, encodingPosition);
            await this.activateGate('encoding-x-gate');
            await this.moveQubitProgressive(0, encodingPosition + 30);
            await this.activateGate('encoding-z-gate');
        } else {
            // For '00', just move through the position without gate interaction
            await this.moveQubitProgressive(0, encodingPosition);
        }
        
        // Ensure qubit 1 also moves to the same x-position
        await this.moveQubitProgressive(1, inputBits === '11' ? encodingPosition + 30 : encodingPosition);
        
        await this.delay(500);
    }
    
    async animateBobDecodingProgressive() {
        this.updateStatus('Bob decoding the quantum information...');
        
        // Move qubits to decoding CNOT (position 4)
        await Promise.all([
            this.moveQubitProgressive(0, this.gatePositions[4]),
            this.moveQubitProgressive(1, this.gatePositions[4])
        ]);
        await this.activateGate('decode-cnot');
        
        // Move qubit 0 to Hadamard (position 5)
        await this.moveQubitProgressive(0, this.gatePositions[5]);
        await this.activateGate('decode-hadamard');
        
        // Ensure qubit 1 also moves to the same x-position
        await this.moveQubitProgressive(1, this.gatePositions[5]);
        
        await this.delay(500);
    }
    
    async animateMeasurementProgressive() {
        this.updateStatus('Measuring quantum states...');
        
        // Move qubits to measurement (position 6)
        await Promise.all([
            this.moveQubitProgressive(0, this.gatePositions[6]),
            this.moveQubitProgressive(1, this.gatePositions[6])
        ]);
        
        // Activate measurement gates
        await Promise.all([
            this.activateGate('measure-0'),
            this.activateGate('measure-1')
        ]);
        
        // Show measurement collapse effect
        const qubits = this.svg.querySelectorAll('.qubit');
        qubits.forEach(qubit => {
            qubit.classList.add('measuring');
            setTimeout(() => {
                qubit.classList.remove('measuring');
            }, 1500);
        });
        
        await this.delay(1500);
    }
    
    async moveQubitProgressive(qubitId, targetX) {
        const qubit = document.getElementById(`qubit-${qubitId}`);
        if (!qubit) return;
        
        return new Promise(resolve => {
            const currentX = parseFloat(qubit.getAttribute('cx'));
            
            // Only move forward, never backward
            if (targetX <= currentX) {
                resolve();
                return;
            }
            
            qubit.style.transition = 'cx 0.8s ease-in-out';
            qubit.setAttribute('cx', targetX);
            
            setTimeout(resolve, 800);
        });
    }

    async animateCustomCircuit(gates) {
        this.updateStatus('Starting Custom Circuit Simulation...');
        
        // Initialize qubits for custom circuit
        this.initializeCustomQubits();
        
        // Animate each gate in sequence
        for (let i = 0; i < gates.length; i++) {
            const gate = gates[i];
            await this.animateCustomGate(gate, i);
        }
        
        // Final measurement simulation
        await this.animateCustomMeasurement();
        
        this.updateStatus('Custom Circuit Simulation Complete! Check results below.');
    }

    initializeCustomQubits() {
        // Clear existing qubits
        const existingQubits = this.svg.querySelectorAll('.qubit');
        existingQubits.forEach(qubit => qubit.remove());
        
        // Add qubits for each qubit line
        for (let i = 0; i < this.numQubits; i++) {
            this.drawQubit(i, 70, this.qubitY[i], `qubit-${i}`);
        }
    }

    async animateCustomGate(gate, gateIndex) {
        const baseX = 120;
        const spacing = 80;
        const targetX = baseX + (gateIndex * spacing);
        
        if (gate.gate === 'cx') {
            // Animate both qubits to the CNOT gate position
            await Promise.all([
                this.moveQubitToPosition(gate.control, targetX),
                this.moveQubitToPosition(gate.target, targetX)
            ]);
            
            // Show entanglement effect
            const controlQubit = document.getElementById(`qubit-${gate.control}`) || document.getElementById(`qubit-${gate.control}-ball`);
            const targetQubit = document.getElementById(`qubit-${gate.target}`) || document.getElementById(`qubit-${gate.target}-ball`);
            if (controlQubit && targetQubit) {
                controlQubit.classList.add('entangled');
                targetQubit.classList.add('entangled');
            }
            
            // Activate the CNOT gate
            const gateElement = document.getElementById(`custom-gate-${gate.id}`);
            if (gateElement) {
                await this.activateGateElement(gateElement);
            }
        } else {
            // Animate single qubit to gate position
            await this.moveQubitToPosition(gate.qubit, targetX);
            
            // Activate the gate
            const gateElement = document.getElementById(`custom-gate-${gate.id}`);
            if (gateElement) {
                await this.activateGateElement(gateElement);
            }
        }
        
        await this.delay(300); // Pause between gates
    }

    async moveQubitToPosition(qubitId, targetX) {
        const qubit = document.getElementById(`qubit-${qubitId}`);
        if (!qubit) return;
        
        return new Promise(resolve => {
            qubit.style.transition = 'transform 0.8s ease-in-out';
            const currentX = parseFloat(qubit.getAttribute('cx'));
            const distance = targetX - currentX;
            
            qubit.style.transform = `translateX(${distance}px)`;
            
            setTimeout(() => {
                qubit.setAttribute('cx', targetX);
                qubit.style.transform = '';
                qubit.style.transition = '';
                resolve();
            }, 800);
        });
    }

    async activateGateElement(gateElement) {
        return new Promise(resolve => {
            gateElement.classList.add('gate-active');
            setTimeout(() => {
                gateElement.classList.remove('gate-active');
                resolve();
            }, 600);
        });
    }

    async animateCustomMeasurement() {
        this.updateStatus('Measuring quantum states...');
        
        // Animate all qubits to final position
        const finalX = 120 + (8 * 80); // Beyond the last gate position
        const promises = [];
        
        for (let i = 0; i < this.numQubits; i++) {
            promises.push(this.moveQubitToPosition(i, finalX));
        }
        
        await Promise.all(promises);
        
        // Show measurement collapse effect
        const qubits = this.svg.querySelectorAll('.qubit');
        qubits.forEach(qubit => {
            qubit.classList.add('measuring');
            setTimeout(() => {
                qubit.classList.remove('measuring');
            }, 1500);
        });
        
        await this.delay(1500);
    }

    async animateBellPairCreation() {
        this.updateStatus('Creating Bell pair entanglement...');
        
        // Animate qubit 0 through Hadamard
        await this.moveQubit(0, this.gatePositions[0]);
        await this.activateGate('hadamard-gate');
        
        // Animate qubits through CNOT
        await this.moveQubit(0, this.gatePositions[1]);
        await this.moveQubit(1, this.gatePositions[1]);
        await this.activateGate('bell-cnot');
        
        // Show entanglement
        this.showEntanglement();
        await this.delay(1000);
    }

    async animateAliceEncoding(inputBits) {
        this.updateStatus(`Alice encoding bits: ${inputBits}`);
        
        // Remove any existing encoding gates
        const existingGates = this.svg.querySelectorAll('.encoding-gate');
        existingGates.forEach(gate => gate.remove());
        
        // Add appropriate encoding gates based on input
        if (inputBits === '01') {
            this.drawGate('X', this.encodingGateX, this.qubitY[0], 'encoding-x-gate');
            document.getElementById('encoding-x-gate').classList.add('encoding-gate');
            await this.moveQubit(0, this.encodingGateX);
            await this.activateGate('encoding-x-gate');
        } else if (inputBits === '10') {
            this.drawGate('Z', this.encodingGateX, this.qubitY[0], 'encoding-z-gate');
            document.getElementById('encoding-z-gate').classList.add('encoding-gate');
            await this.moveQubit(0, this.encodingGateX);
            await this.activateGate('encoding-z-gate');
        } else if (inputBits === '11') {
            this.drawGate('Z', this.encodingGateX, this.qubitY[0], 'encoding-z-gate');
            this.drawGate('X', this.encodingGateX + 50, this.qubitY[0], 'encoding-x-gate');
            document.getElementById('encoding-z-gate').classList.add('encoding-gate');
            document.getElementById('encoding-x-gate').classList.add('encoding-gate');
            await this.moveQubit(0, this.encodingGateX);
            await this.activateGate('encoding-z-gate');
            await this.moveQubit(0, this.encodingGateX + 50);
            await this.activateGate('encoding-x-gate');
        }
        // For '00', no gates are applied (identity)
        
        await this.delay(500);
    }

    async animateBobDecoding() {
        this.updateStatus('Bob decoding the quantum information...');
        
        // Move qubits to decoding gates
        await this.moveQubit(0, this.gatePositions[4]);
        await this.moveQubit(1, this.gatePositions[4]);
        
        // Activate CNOT
        await this.activateGate('decode-cnot');
        
        // Activate Hadamard
        await this.activateGate('decode-hadamard');
        
        await this.delay(500);
    }

    async animateMeasurement() {
        this.updateStatus('Measuring qubits...');
        
        // Move qubits to measurement
        await this.moveQubit(0, this.gatePositions[5]);
        await this.moveQubit(1, this.gatePositions[5]);
        
        // Activate measurements
        await Promise.all([
            this.activateGate('measure-0'),
            this.activateGate('measure-1')
        ]);
        
        // Show measurement collapse effect
        this.showMeasurementCollapse();
        
        await this.delay(1000);
    }

    async moveQubit(qubitId, targetX) {
        const qubit = document.getElementById(`qubit-${qubitId}-ball`);
        if (!qubit) return;
        
        return new Promise(resolve => {
            qubit.style.transition = 'transform 1s ease-in-out';
            const currentX = parseFloat(qubit.getAttribute('cx'));
            const distance = targetX - currentX;
            
            qubit.style.transform = `translateX(${distance}px)`;
            
            setTimeout(() => {
                qubit.setAttribute('cx', targetX);
                qubit.style.transform = '';
                qubit.style.transition = '';
                resolve();
            }, 1000);
        });
    }

    // Keep the new moveQubitToPosition method for custom circuits
    async moveQubitToPosition(qubitId, targetX) {
        const qubit = document.getElementById(`qubit-${qubitId}`);
        if (!qubit) {
            // Try alternative ID format
            const altQubit = document.getElementById(`qubit-${qubitId}-ball`);
            if (altQubit) {
                return this.moveQubit(qubitId, targetX);
            }
            return;
        }
        
        return new Promise(resolve => {
            qubit.style.transition = 'transform 0.8s ease-in-out';
            const currentX = parseFloat(qubit.getAttribute('cx'));
            const distance = targetX - currentX;
            
            qubit.style.transform = `translateX(${distance}px)`;
            
            setTimeout(() => {
                qubit.setAttribute('cx', targetX);
                qubit.style.transform = '';
                qubit.style.transition = '';
                resolve();
            }, 800);
        });
    }

    async activateGate(gateId) {
        const gate = document.getElementById(gateId);
        if (!gate) return;
        
        return new Promise(resolve => {
            gate.classList.add('gate-active');
            setTimeout(() => {
                gate.classList.remove('gate-active');
                resolve();
            }, 800);
        });
    }

    showEntanglement() {
        const qubit0 = document.getElementById('qubit-0-ball');
        const qubit1 = document.getElementById('qubit-1-ball');
        
        if (qubit0 && qubit1) {
            qubit0.classList.add('entangled');
            qubit1.classList.add('entangled');
        }
    }

    showMeasurementCollapse() {
        const qubit0 = document.getElementById('qubit-0-ball');
        const qubit1 = document.getElementById('qubit-1-ball');
        
        if (qubit0 && qubit1) {
            qubit0.classList.remove('entangled');
            qubit1.classList.remove('entangled');
            qubit0.classList.add('measuring');
            qubit1.classList.add('measuring');
            
            setTimeout(() => {
                qubit0.classList.remove('measuring');
                qubit1.classList.remove('measuring');
            }, 1500);
        }
    }

    updateStatus(message) {
        const status = document.getElementById('circuitStatus');
        if (status) {
            status.textContent = message;
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    reset() {
        // Reset to initial state
        this.initializeSVG();
        this.drawBaseCircuit();
        this.updateStatus('Ready to simulate...');
    }
}

class CustomCircuitBuilder {
    constructor() {
        this.numQubits = 2;
        this.gates = [];
        this.canvas = document.getElementById('customCircuitCanvas');
        this.initializeCanvas();
        this.setupEventListeners();
        this.setupDragAndDrop();
    }

    initializeCanvas() {
        this.renderCanvas();
    }

    setupEventListeners() {
        // Update number of qubits
        document.getElementById('updateQubits').addEventListener('click', () => {
            this.updateNumQubits();
        });

        // Clear circuit
        document.getElementById('clearCustomCircuit').addEventListener('click', () => {
            this.clearCircuit();
        });

        // Number input change
        document.getElementById('numQubitsInput').addEventListener('change', () => {
            this.updateNumQubits();
        });
    }

    setupDragAndDrop() {
        // Make gates draggable
        const draggableGates = document.querySelectorAll('.draggable-gate');
        draggableGates.forEach(gate => {
            gate.addEventListener('dragstart', this.handleDragStart.bind(this));
            gate.addEventListener('dragend', this.handleDragEnd.bind(this));
            
            // Touch support for mobile
            gate.addEventListener('touchstart', this.handleTouchStart.bind(this));
            gate.addEventListener('touchmove', this.handleTouchMove.bind(this));
            gate.addEventListener('touchend', this.handleTouchEnd.bind(this));
        });
        
        // Variables for touch handling
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.isDragging = false;
        this.dragGhost = null;
    }

    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        this.touchStartX = touch.clientX;
        this.touchStartY = touch.clientY;
        this.isDragging = true;
        
        // Create visual feedback
        e.target.classList.add('drag-ghost');
        
        // Create drag ghost for mobile
        this.dragGhost = e.target.cloneNode(true);
        this.dragGhost.style.position = 'fixed';
        this.dragGhost.style.pointerEvents = 'none';
        this.dragGhost.style.zIndex = '9999';
        this.dragGhost.style.opacity = '0.8';
        this.dragGhost.style.transform = 'scale(1.1)';
        document.body.appendChild(this.dragGhost);
    }

    handleTouchMove(e) {
        if (!this.isDragging) return;
        e.preventDefault();
        
        const touch = e.touches[0];
        if (this.dragGhost) {
            this.dragGhost.style.left = (touch.clientX - 50) + 'px';
            this.dragGhost.style.top = (touch.clientY - 50) + 'px';
        }
        
        // Highlight drop zones
        const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY);
        if (elementBelow && elementBelow.classList.contains('drop-zone')) {
            // Remove previous highlights
            document.querySelectorAll('.drop-zone').forEach(zone => zone.classList.remove('drag-over'));
            elementBelow.classList.add('drag-over');
        }
    }

    handleTouchEnd(e) {
        if (!this.isDragging) return;
        e.preventDefault();
        
        const touch = e.changedTouches[0];
        const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY);
        
        // Clean up
        this.isDragging = false;
        if (this.dragGhost) {
            document.body.removeChild(this.dragGhost);
            this.dragGhost = null;
        }
        
        // Remove visual feedback
        document.querySelectorAll('.draggable-gate').forEach(gate => gate.classList.remove('drag-ghost'));
        document.querySelectorAll('.drop-zone').forEach(zone => zone.classList.remove('drag-over'));
        
        // Handle drop
        if (elementBelow && elementBelow.classList.contains('drop-zone')) {
            const gateType = e.target.dataset.gate;
            const qubit = parseInt(elementBelow.dataset.qubit);
            const position = parseInt(elementBelow.dataset.position);
            
            if (gateType === 'cx') {
                this.handleCNOTDrop(qubit, position);
            } else {
                this.addGateToCircuit(gateType, qubit, position);
            }
        }
    }

    handleDragStart(e) {
        const gateType = e.target.dataset.gate;
        e.dataTransfer.setData('text/plain', gateType);
        e.target.classList.add('drag-ghost');
    }

    handleDragEnd(e) {
        e.target.classList.remove('drag-ghost');
    }

    updateNumQubits() {
        const input = document.getElementById('numQubitsInput');
        const newNumQubits = parseInt(input.value);
        
        if (newNumQubits >= 1 && newNumQubits <= 5) {
            this.numQubits = newNumQubits;
            this.gates = this.gates.filter(gate => {
                if (gate.gate === 'cx') {
                    return gate.control < this.numQubits && gate.target < this.numQubits;
                } else {
                    return gate.qubit < this.numQubits;
                }
            });
            this.renderCanvas();
            this.updateMainCircuitVisualization();
        }
    }

    renderCanvas() {
        this.canvas.innerHTML = '';
        
        // Create circuit layout
        for (let qubit = 0; qubit < this.numQubits; qubit++) {
            this.createQubitLine(qubit);
        }
        
        // Render existing gates
        this.renderGates();
    }

    createQubitLine(qubitIndex) {
        const qubitLine = document.createElement('div');
        qubitLine.className = 'qubit-line-canvas';
        qubitLine.dataset.qubit = qubitIndex;
        
        // Qubit label
        const label = document.createElement('div');
        label.className = 'qubit-label-canvas';
        label.textContent = `q${qubitIndex}`;
        qubitLine.appendChild(label);
        
        // Create drop zones (8 positions per qubit)
        for (let pos = 0; pos < 8; pos++) {
            const dropZone = document.createElement('div');
            dropZone.className = 'drop-zone';
            dropZone.dataset.qubit = qubitIndex;
            dropZone.dataset.position = pos;
            
            // Setup drop events
            dropZone.addEventListener('dragover', this.handleDragOver.bind(this));
            dropZone.addEventListener('drop', this.handleDrop.bind(this));
            dropZone.addEventListener('dragleave', this.handleDragLeave.bind(this));
            
            qubitLine.appendChild(dropZone);
        }
        
        this.canvas.appendChild(qubitLine);
    }

    handleDragOver(e) {
        e.preventDefault();
        e.target.classList.add('drag-over');
    }

    handleDragLeave(e) {
        e.target.classList.remove('drag-over');
    }

    handleDrop(e) {
        e.preventDefault();
        e.target.classList.remove('drag-over');
        
        const gateType = e.dataTransfer.getData('text/plain');
        const qubit = parseInt(e.target.dataset.qubit);
        const position = parseInt(e.target.dataset.position);
        
        if (gateType === 'cx') {
            this.handleCNOTDrop(qubit, position);
        } else {
            this.addGateToCircuit(gateType, qubit, position);
        }
    }

    handleCNOTDrop(qubit, position) {
        // For CNOT gates, we need to select control and target qubits
        const controlQubit = qubit;
        let targetQubit = qubit === 0 ? 1 : qubit - 1; // Default target
        
        // Ensure target is different from control and within range
        if (targetQubit >= this.numQubits) {
            targetQubit = this.numQubits - 1;
        }
        
        if (targetQubit === controlQubit && this.numQubits > 1) {
            targetQubit = controlQubit === 0 ? 1 : 0;
        }
        
        // Show modal or use default behavior for now
        this.addGateToCircuit('cx', controlQubit, position, targetQubit);
    }

    addGateToCircuit(gateType, qubit, position, targetQubit = null) {
        // Check if position is already occupied
        const existingGate = this.gates.find(g => 
            g.position === position && 
            (g.qubit === qubit || g.control === qubit || g.target === qubit)
        );
        
        if (existingGate) {
            // Replace existing gate
            this.removeGate(existingGate);
        }
        
        const gate = {
            id: Date.now() + Math.random(),
            gate: gateType,
            position: position
        };
        
        if (gateType === 'cx') {
            gate.control = qubit;
            gate.target = targetQubit !== null ? targetQubit : (qubit === 0 ? 1 : 0);
            
            // Ensure target is valid
            if (gate.target >= this.numQubits || gate.target === gate.control) {
                gate.target = gate.control === 0 ? Math.min(1, this.numQubits - 1) : 0;
            }
        } else {
            gate.qubit = qubit;
        }
        
        this.gates.push(gate);
        this.gates.sort((a, b) => a.position - b.position); // Keep gates ordered by position
        
        // Visual feedback
        this.showSuccessMessage(`Added ${gateType.toUpperCase()} gate successfully!`);
        
        this.renderCanvas();
        this.updateMainCircuitVisualization();
    }

    showSuccessMessage(message) {
        // Create temporary success message
        const successDiv = document.createElement('div');
        successDiv.textContent = message;
        successDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            font-weight: 600;
            z-index: 10000;
            box-shadow: 0 4px 15px rgba(17, 153, 142, 0.3);
            animation: slideInRight 0.3s ease-out;
        `;
        
        document.body.appendChild(successDiv);
        
        setTimeout(() => {
            successDiv.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => {
                if (document.body.contains(successDiv)) {
                    document.body.removeChild(successDiv);
                }
            }, 300);
        }, 2000);
    }

    showCompletionNotification(simulationType, result) {
        const notification = document.createElement('div');
        notification.className = 'completion-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-icon">✅</div>
                <div class="notification-text">
                    <strong>${simulationType} Complete!</strong><br>
                    Result: |${result}⟩
                </div>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
            color: white;
            padding: 15px;
            border-radius: 10px;
            box-shadow: 0 4px 20px rgba(17, 153, 142, 0.3);
            z-index: 10000;
            animation: slideInRight 0.5s ease-out;
            max-width: 300px;
        `;
        
        document.body.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease-in';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.remove();
                    }
                }, 300);
            }
        }, 5000);
    }

    renderGates() {
        // Group gates by position to handle CNOT connections
        const gatesByPosition = {};
        this.gates.forEach(gate => {
            if (!gatesByPosition[gate.position]) {
                gatesByPosition[gate.position] = [];
            }
            gatesByPosition[gate.position].push(gate);
        });
        
        Object.keys(gatesByPosition).forEach(position => {
            const positionGates = gatesByPosition[position];
            this.renderGatesAtPosition(positionGates, parseInt(position));
        });
    }

    renderGatesAtPosition(gates, position) {
        gates.forEach(gate => {
            if (gate.gate === 'cx') {
                this.renderCNOTGate(gate, position);
            } else {
                this.renderSingleQubitGate(gate, position);
            }
        });
    }

    renderSingleQubitGate(gate, position) {
        const qubitLine = this.canvas.children[gate.qubit];
        const dropZone = qubitLine.children[position + 1]; // +1 for label
        
        dropZone.classList.add('occupied');
        dropZone.innerHTML = '';
        
        const gateElement = document.createElement('div');
        gateElement.className = 'canvas-gate gate-placed';
        gateElement.textContent = gate.gate.toUpperCase();
        gateElement.dataset.gateId = gate.id;
        
        // Add delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '×';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.removeGate(gate);
        });
        
        gateElement.appendChild(deleteBtn);
        dropZone.appendChild(gateElement);
    }

    renderCNOTGate(gate, position) {
        const controlLine = this.canvas.children[gate.control];
        const targetLine = this.canvas.children[gate.target];
        const controlZone = controlLine.children[position + 1];
        const targetZone = targetLine.children[position + 1];
        
        controlZone.classList.add('occupied');
        targetZone.classList.add('occupied');
        
        // Control dot
        const controlDot = document.createElement('div');
        controlDot.className = 'canvas-gate gate-placed';
        controlDot.textContent = '●';
        controlDot.style.background = '#2c3e50';
        controlDot.dataset.gateId = gate.id;
        
        // Target gate
        const targetGate = document.createElement('div');
        targetGate.className = 'canvas-gate cnot-canvas gate-placed';
        targetGate.textContent = '⊕';
        targetGate.dataset.gateId = gate.id;
        
        // Add delete buttons
        [controlDot, targetGate].forEach(element => {
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = '×';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeGate(gate);
            });
            element.appendChild(deleteBtn);
        });
        
        // Connection line
        if (Math.abs(gate.control - gate.target) > 0) {
            const connection = document.createElement('div');
            connection.className = 'cnot-connection';
            const minQubit = Math.min(gate.control, gate.target);
            const maxQubit = Math.max(gate.control, gate.target);
            const lineHeight = (maxQubit - minQubit) * 80; // 80px per qubit line
            
            connection.style.height = `${lineHeight}px`;
            connection.style.top = '30px';
            controlDot.appendChild(connection);
        }
        
        controlZone.appendChild(controlDot);
        targetZone.appendChild(targetGate);
    }

    removeGate(gate) {
        this.gates = this.gates.filter(g => g.id !== gate.id);
        this.renderCanvas();
        this.updateMainCircuitVisualization();
    }

    clearCircuit() {
        this.gates = [];
        this.renderCanvas();
        this.updateMainCircuitVisualization();
    }

    updateMainCircuitVisualization() {
        // Update the main circuit panel to show custom circuit
        const circuitRenderer = window.quantumSimulator?.circuitRenderer;
        if (circuitRenderer && circuitRenderer.mode === 'custom') {
            // Sync gates with main circuit renderer
            circuitRenderer.customGates = this.getGatesForSimulation().map((gate, index) => ({
                ...gate,
                id: `main-gate-${Date.now()}-${index}`,
                position: index
            }));
            circuitRenderer.numQubits = this.numQubits;
            circuitRenderer.redrawCustomCircuit();
            
            if (this.gates.length > 0) {
                circuitRenderer.updateStatus(`Custom circuit with ${this.numQubits} qubits and ${this.gates.length} gates - Ready to simulate`);
            } else {
                circuitRenderer.updateStatus('Custom Circuit Mode - Drag gates here to build');
            }
        }
    }

    renderCustomCircuitInMainPanel(renderer) {
        // Clear and setup custom circuit in main panel
        renderer.initializeSVG();
        renderer.width = 900;
        renderer.height = 100 + (this.numQubits * 80);
        renderer.qubitY = [];
        
        // Calculate qubit positions
        for (let i = 0; i < this.numQubits; i++) {
            renderer.qubitY[i] = 80 + (i * 80);
        }
        
        // Draw qubit lines
        for (let i = 0; i < this.numQubits; i++) {
            renderer.drawQubitLine(i, 50, 850, renderer.qubitY[i]);
            renderer.addText(`|${i}⟩`, 20, renderer.qubitY[i], 'qubit-label');
        }
        
        // Render gates
        this.renderGatesInMainPanel(renderer);
        
        renderer.updateStatus(`Custom circuit with ${this.numQubits} qubits and ${this.gates.length} gates`);
    }

    renderGatesInMainPanel(renderer) {
        const gatePositions = [150, 200, 250, 300, 350, 400, 450, 500]; // X positions
        
        this.gates.forEach(gate => {
            const x = gatePositions[gate.position] || 150 + (gate.position * 50);
            
            if (gate.gate === 'cx') {
                renderer.drawCNOTGate(x, renderer.qubitY[gate.control], renderer.qubitY[gate.target], `custom-gate-${gate.id}`);
            } else {
                const y = renderer.qubitY[gate.qubit];
                renderer.drawGate(gate.gate.toUpperCase(), x, y, `custom-gate-${gate.id}`);
            }
        });
    }

    getGatesForSimulation() {
        // Convert gates to format expected by backend
        return this.gates.map(gate => {
            if (gate.gate === 'cx') {
                return {
                    gate: gate.gate,
                    control: gate.control,
                    target: gate.target
                };
            } else {
                return {
                    gate: gate.gate,
                    qubit: gate.qubit
                };
            }
        });
    }
}

class QuantumSimulator {
    constructor() {
        this.gates = [];
        this.circuitRenderer = new CircuitRenderer();
        this.customCircuitBuilder = new CustomCircuitBuilder();
        this.initializeEventListeners();
        this.updateTwoQubitInputs();
        
        // Store reference for cross-class communication
        window.quantumSimulator = this;
        
        // Initialize visualizer buttons
        this.initializeVisualizerButtons();
    }

    initializeEventListeners() {
        // Superdense Coding
        document.getElementById('simulateSDC').addEventListener('click', () => this.simulateSuperdenseCoding());
        
        // Custom Circuit Simulation
        document.getElementById('simulateCustom').addEventListener('click', () => this.simulateCustomCircuit());
        
        // Visualizer Simulate Buttons
        document.getElementById('simulateVisualizerSDC').addEventListener('click', () => this.simulateFromVisualizer('sdc'));
        document.getElementById('simulateVisualizerCustom').addEventListener('click', () => this.simulateFromVisualizer('custom'));
        
        // Circuit Mode Switching
        document.getElementById('modeSuperdense').addEventListener('click', () => this.switchToSuperdenseMode());
        document.getElementById('modeCustom').addEventListener('click', () => this.switchToCustomMode());
        
        // Learning Tabs
        document.querySelectorAll('.learn-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchLearningTab(e.target.dataset.tab));
        });
        
        // Bits selection change for learning content
        document.getElementById('bitsSelect').addEventListener('change', () => this.updateLearningContent());
    }

    initializeVisualizerButtons() {
        // Initially show superdense button, hide custom button
        document.getElementById('simulateVisualizerSDC').classList.remove('hidden');
        document.getElementById('simulateVisualizerCustom').classList.add('hidden');
    }

    // Remove old updateTwoQubitInputs method as it's no longer needed
    updateTwoQubitInputs() {
        // This method is kept for compatibility but no longer used
    }

    switchToSuperdenseMode() {
        document.getElementById('modeSuperdense').classList.add('active');
        document.getElementById('modeCustom').classList.remove('active');
        this.circuitRenderer.switchMode('superdense', 2);
        this.circuitRenderer.updateStatus('Superdense Coding Mode - Ready to simulate');
        
        // Show/hide appropriate simulate buttons
        document.getElementById('simulateVisualizerSDC').classList.remove('hidden');
        document.getElementById('simulateVisualizerCustom').classList.add('hidden');
    }

    switchToCustomMode() {
        document.getElementById('modeCustom').classList.add('active');
        document.getElementById('modeSuperdense').classList.remove('active');
        const numQubits = this.customCircuitBuilder.numQubits;
        this.circuitRenderer.switchMode('custom', numQubits);
        this.circuitRenderer.updateStatus('Custom Circuit Mode - Drag gates here to build');
        
        // Show/hide appropriate simulate buttons
        document.getElementById('simulateVisualizerCustom').classList.remove('hidden');
        document.getElementById('simulateVisualizerSDC').classList.add('hidden');
        
        // Update the visualizer with current custom gates
        this.updateVisualizerWithCustomGates();
    }

    async simulateFromVisualizer(mode) {
        if (mode === 'sdc') {
            // Get the selected bits from the superdense coding section
            const selectedBits = document.getElementById('bitsSelect').value;
            
            // Reset and start animation
            this.circuitRenderer.reset();
            
            // Show loading in visualizer status
            this.circuitRenderer.updateStatus('Simulating Superdense Coding Protocol...');
            
            try {
                // Start animation
                const animationPromise = this.circuitRenderer.animateSuperdenseCoding(selectedBits);
                
                // Run backend simulation
                const response = await fetch('/api/simulate_sdc/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        bits: selectedBits
                    })
                });

                const data = await response.json();
                await animationPromise;
                
                if (data.success) {
                    this.circuitRenderer.updateStatus(`Simulation Complete! Result: ${data.decoded_bits}`);
                    this.displaySDCResults(data);
                } else {
                    this.circuitRenderer.updateStatus('Simulation failed');
                }
            } catch (error) {
                this.circuitRenderer.updateStatus('Simulation error occurred');
            }
        } else if (mode === 'custom') {
            const gates = this.customCircuitBuilder.getGatesForSimulation();
            
            if (gates.length === 0) {
                this.circuitRenderer.updateStatus('No gates to simulate - build a circuit first!');
                return;
            }

            this.circuitRenderer.updateStatus('Simulating Custom Circuit...');
            
            try {
                // Start animation
                const animationPromise = this.circuitRenderer.animateCustomCircuit(gates);
                
                // Run backend simulation
                const response = await fetch('/api/simulate_custom/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        gates: gates
                    })
                });

                const data = await response.json();
                await animationPromise;
                
                if (data.success) {
                    this.circuitRenderer.updateStatus(`Custom Circuit Simulation Complete!`);
                    this.displayCustomResults(data);
                } else {
                    this.circuitRenderer.updateStatus('Simulation failed');
                }
            } catch (error) {
                this.circuitRenderer.updateStatus('Simulation error occurred');
            }
        }
    }

    updateVisualizerWithCustomGates() {
        // Sync custom circuit gates with the visualizer
        const gates = this.customCircuitBuilder.getGatesForSimulation();
        if (gates.length > 0) {
            this.circuitRenderer.customGates = gates.map((gate, index) => ({
                ...gate,
                id: `viz-gate-${Date.now()}-${index}`,
                position: index
            }));
            this.circuitRenderer.redrawCustomCircuit();
            this.circuitRenderer.updateStatus(`Custom circuit loaded with ${gates.length} gates`);
        } else {
            this.circuitRenderer.customGates = [];
            this.circuitRenderer.redrawCustomCircuit();
            this.circuitRenderer.updateStatus('Custom Circuit Mode - Drag gates here to build');
        }
    }

    switchLearningTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.learn-tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Update content
        document.querySelectorAll('.learn-tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.querySelector(`[data-content="${tabName}"]`).classList.add('active');
        
        // Update encoding explanation based on selected bits
        if (tabName === 'step2') {
            this.updateLearningContent();
        }
    }

    updateLearningContent() {
        const selectedBits = document.getElementById('bitsSelect').value;
        const explanation = document.getElementById('encodingExplanation');
        const encodingItems = document.querySelectorAll('.encoding-item');
        
        // Remove previous selection
        encodingItems.forEach(item => item.classList.remove('selected'));
        
        // Update explanation based on selected bits
        const explanations = {
            '00': 'Alice wants to send "00". She applies the Identity operation (does nothing) to her qubit.',
            '01': 'Alice wants to send "01". She applies a Pauli-X gate (bit flip) to her qubit.',
            '10': 'Alice wants to send "10". She applies a Pauli-Z gate (phase flip) to her qubit.',
            '11': 'Alice wants to send "11". She applies both Pauli-X and Pauli-Z gates to her qubit.'
        };
        
        if (explanation) {
            explanation.textContent = explanations[selectedBits];
        }
        
        // Highlight the corresponding encoding option
        const targetIndex = ['00', '01', '10', '11'].indexOf(selectedBits);
        if (targetIndex >= 0 && encodingItems[targetIndex]) {
            encodingItems[targetIndex].classList.add('selected');
        }
    }

    async simulateSuperdenseCoding() {
        const bitsSelect = document.getElementById('bitsSelect');
        const selectedBits = bitsSelect.value;
        
        // Reset circuit and start animation
        this.circuitRenderer.reset();
        
        // Show loading state
        this.showLoading('sdc');
        this.hideResults('sdc');
        this.hideError('sdc');

        try {
            // Start circuit animation
            const animationPromise = this.circuitRenderer.animateSuperdenseCoding(selectedBits);
            
            // Start backend simulation
            const response = await fetch('/api/simulate_sdc/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    bits: selectedBits
                })
            });

            const data = await response.json();

            // Wait for animation to complete
            await animationPromise;

            if (data.success) {
                this.displaySDCResults(data);
            } else {
                this.showError('sdc', data.error || 'Simulation failed');
            }
        } catch (error) {
            console.error('Error:', error);
            this.showError('sdc', 'Network error: ' + error.message);
        } finally {
            this.hideLoading('sdc');
        }
    }

    displaySDCResults(data) {
        // Store simulation results for integration with step analysis
        this.lastSimulationResults = data;
        
        // Display input and decoded bits
        document.getElementById('inputBits').textContent = data.input_bits;
        document.getElementById('decodedBits').textContent = data.decoded_bits;
        
        // Display probabilities in the main results section
        const probabilitiesContainer = document.getElementById('probabilities');
        probabilitiesContainer.innerHTML = '';
        
        Object.entries(data.probabilities).forEach(([state, prob]) => {
            const probItem = document.createElement('div');
            probItem.className = 'prob-item';
            probItem.innerHTML = `
                <span class="state">|${state}⟩</span>
                <span class="value">${(prob * 100).toFixed(1)}%</span>
            `;
            probabilitiesContainer.appendChild(probItem);
        });
        
        // Update probability panel with actual simulation results
        this.updateProbabilityPanel(data.probabilities, data.shots || 1024);
        
        // If step-by-step mode is active, update the final step with actual results
        if (this.circuitRenderer.stepByStepMode) {
            this.updateFinalStepWithResults(data);
            // Show completion notification
            this.showCompletionNotification('Superdense Coding', data.decoded_bits);
        }
        
        // Show results (no longer displaying static circuit image)
        this.showResults('sdc');
    }
    
    updateFinalStepWithResults(data) {
        // Update the final measurement step with actual simulation results
        const finalStepIndex = this.circuitRenderer.totalSteps - 1;
        
        if (this.circuitRenderer.animationSteps[finalStepIndex]) {
            // Update the final step with actual probabilities
            this.circuitRenderer.animationSteps[finalStepIndex].quantumState = data.probabilities;
            
            // If we're currently on the final step, update the visualization
            if (this.circuitRenderer.currentStep === finalStepIndex) {
                this.circuitRenderer.updateStepProbabilityAnalysis(data.probabilities, 2);
            }
            
            // Update saved state if it exists
            if (this.circuitRenderer.savedStates.has(finalStepIndex)) {
                const savedState = this.circuitRenderer.savedStates.get(finalStepIndex);
                savedState.quantumState = data.probabilities;
                savedState.description = `Measurement complete! Result: |${data.decoded_bits}⟩ (${(data.probabilities[data.decoded_bits] * 100).toFixed(1)}% probability)`;
                this.circuitRenderer.savedStates.set(finalStepIndex, savedState);
            }
        }
    }
    
    updateProbabilityPanel(probabilities, totalShots) {
        const chartContainer = document.getElementById('probabilityChart');
        const totalShotsElement = document.getElementById('totalShots');
        const mostLikelyElement = document.getElementById('mostLikely');
        
        // Update info section
        if (totalShotsElement) totalShotsElement.textContent = totalShots.toLocaleString();
        
        // Find most likely outcome
        let maxProb = 0;
        let mostLikely = '';
        Object.entries(probabilities).forEach(([state, prob]) => {
            if (prob > maxProb) {
                maxProb = prob;
                mostLikely = `|${state}⟩ (${(prob * 100).toFixed(1)}%)`;
            }
        });
        if (mostLikelyElement) mostLikelyElement.textContent = mostLikely;
        
        // Create bar chart
        chartContainer.innerHTML = '';
        const barChart = document.createElement('div');
        barChart.className = 'bar-chart';
        
        // Sort states for consistent display
        const sortedStates = Object.entries(probabilities).sort(([a], [b]) => a.localeCompare(b));
        
        sortedStates.forEach(([state, prob], index) => {
            const barItem = document.createElement('div');
            barItem.className = 'bar-item';
            
            const barLabel = document.createElement('div');
            barLabel.className = 'bar-label';
            barLabel.textContent = `|${state}⟩`;
            
            const barContainer = document.createElement('div');
            barContainer.className = 'bar-container';
            
            const barFill = document.createElement('div');
            barFill.className = 'bar-fill';
            const percentage = prob * 100;
            barFill.style.width = `${percentage}%`;
            
            const barValue = document.createElement('div');
            barValue.className = 'bar-value';
            barValue.textContent = `${percentage.toFixed(1)}%`;
            
            barFill.appendChild(barValue);
            barContainer.appendChild(barFill);
            barItem.appendChild(barLabel);
            barItem.appendChild(barContainer);
            barChart.appendChild(barItem);
            
            // Animate bar growth with delay
            setTimeout(() => {
                barFill.classList.add('animate');
            }, index * 100);
        });
        
        chartContainer.appendChild(barChart);
    }

    async simulateCustomCircuit() {
        const gates = this.customCircuitBuilder.getGatesForSimulation();
        
        if (gates.length === 0) {
            this.showError('custom', 'Please add at least one gate to simulate');
            return;
        }

        // Switch to custom mode and prepare for animation
        this.switchToCustomMode();
        
        // Show loading state
        this.showLoading('custom');
        this.hideResults('custom');
        this.hideError('custom');

        try {
            // Start circuit animation for custom circuit
            const animationPromise = this.circuitRenderer.animateCustomCircuit(gates);
            
            // Start backend simulation
            const response = await fetch('/api/simulate_custom/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    gates: gates
                })
            });

            const data = await response.json();

            // Wait for animation to complete
            await animationPromise;

            if (data.success) {
                this.displayCustomResults(data);
            } else {
                this.showError('custom', data.error || 'Simulation failed');
            }
        } catch (error) {
            console.error('Error:', error);
            this.showError('custom', 'Network error: ' + error.message);
        } finally {
            this.hideLoading('custom');
        }
    }

    displayCustomResults(data) {
        // Store simulation results for integration with step analysis
        this.lastSimulationResults = data;
        
        // Display number of qubits
        document.getElementById('numQubits').textContent = data.num_qubits;
        
        // Display statevector
        const statevectorContainer = document.getElementById('statevector');
        statevectorContainer.innerHTML = '';
        
        Object.entries(data.statevector).forEach(([state, info]) => {
            const stateItem = document.createElement('div');
            stateItem.className = 'state-item';
            stateItem.innerHTML = `
                <span class="state">|${state}⟩</span>
                <span class="value">${(info.probability * 100).toFixed(1)}%</span>
                <div class="amplitude">
                    ${info.real.toFixed(3)} ${info.imag >= 0 ? '+' : ''}${info.imag.toFixed(3)}i
                </div>
            `;
            statevectorContainer.appendChild(stateItem);
        });
        
        // Display measurement probabilities
        const probabilitiesContainer = document.getElementById('customProbabilities');
        probabilitiesContainer.innerHTML = '';
        
        Object.entries(data.measurement_probabilities).forEach(([state, prob]) => {
            const probItem = document.createElement('div');
            probItem.className = 'prob-item';
            probItem.innerHTML = `
                <span class="state">|${state}⟩</span>
                <span class="value">${(prob * 100).toFixed(1)}%</span>
            `;
            probabilitiesContainer.appendChild(probItem);
        });
        
        // Update probability panel with measurement probabilities
        this.updateProbabilityPanel(data.measurement_probabilities, data.shots || 1024);
        
        // If step-by-step mode is active, update the final step with actual results
        if (this.circuitRenderer.stepByStepMode) {
            this.updateCustomFinalStepWithResults(data);
        }
        
        // Display Bloch sphere for single qubit
        const blochSphere = document.getElementById('blochSphere');
        if (data.bloch_image && data.num_qubits === 1) {
            const blochContainer = document.getElementById('blochImage');
            blochContainer.innerHTML = `<img src="data:image/png;base64,${data.bloch_image}" alt="Bloch Sphere">`;
            blochSphere.classList.remove('hidden');
        } else {
            blochSphere.classList.add('hidden');
        }
        
        // Show results
        this.showResults('custom');
    }
    
    updateCustomFinalStepWithResults(data) {
        // Update the final measurement step with actual simulation results
        const finalStepIndex = this.circuitRenderer.totalSteps - 1;
        
        if (this.circuitRenderer.animationSteps[finalStepIndex]) {
            // Update the final step with actual probabilities
            this.circuitRenderer.animationSteps[finalStepIndex].quantumState = data.measurement_probabilities;
            
            // If we're currently on the final step, update the visualization
            if (this.circuitRenderer.currentStep === finalStepIndex) {
                this.circuitRenderer.updateStepProbabilityAnalysis(
                    data.measurement_probabilities, 
                    data.num_qubits
                );
            }
            
            // Update saved state if it exists
            if (this.circuitRenderer.savedStates.has(finalStepIndex)) {
                const savedState = this.circuitRenderer.savedStates.get(finalStepIndex);
                savedState.quantumState = data.measurement_probabilities;
                savedState.description = `Custom circuit measurement complete! ${data.num_qubits} qubits measured.`;
                this.circuitRenderer.savedStates.set(finalStepIndex, savedState);
            }
        }
    }

    showLoading(section) {
        document.getElementById(`${section}Loading`).classList.remove('hidden');
    }

    hideLoading(section) {
        document.getElementById(`${section}Loading`).classList.add('hidden');
    }

    showResults(section) {
        const resultsId = section === 'sdc' ? 'sdcResults' : 'customResults';
        document.getElementById(resultsId).classList.remove('hidden');
    }

    hideResults(section) {
        const resultsId = section === 'sdc' ? 'sdcResults' : 'customResults';
        document.getElementById(resultsId).classList.add('hidden');
    }

    showError(section, message) {
        const errorId = section === 'sdc' ? 'sdcError' : 'customError';
        const errorElement = document.getElementById(errorId);
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
    }

    hideError(section) {
        const errorId = section === 'sdc' ? 'sdcError' : 'customError';
        document.getElementById(errorId).classList.add('hidden');
    }
}

// Initialize the simulator when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new QuantumSimulator();
});

// Add some visual feedback for interactions
document.addEventListener('DOMContentLoaded', () => {
    // Add click effects to buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            // Create ripple effect
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255,255,255,0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
    
    // Add CSS for ripple animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(2);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Enter key to simulate when appropriate input is focused
    if (e.key === 'Enter') {
        const focusedElement = document.activeElement;
        
        if (focusedElement.id === 'bitsSelect') {
            document.getElementById('simulateSDC').click();
        } else if (['gateSelect', 'qubitIndex', 'targetQubit'].includes(focusedElement.id)) {
            document.getElementById('addGate').click();
        }
    }
    
    // Escape key to clear results
    if (e.key === 'Escape') {
        document.querySelectorAll('.results').forEach(result => {
            result.classList.add('hidden');
        });
        document.querySelectorAll('.error').forEach(error => {
            error.classList.add('hidden');
        });
    }
});