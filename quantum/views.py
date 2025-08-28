import json
import base64
import io
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from qiskit import QuantumCircuit, transpile
from qiskit.visualization import circuit_drawer, plot_bloch_multivector
from qiskit_aer import AerSimulator
from qiskit.quantum_info import Statevector
import matplotlib.pyplot as plt
import matplotlib
matplotlib.use('Agg')  # Use non-interactive backend

def circuit_to_base64_png(circuit):
    """Convert a Qiskit circuit to a base64-encoded PNG image."""
    try:
        fig = circuit_drawer(circuit, output='mpl', style='iqp')
        buffer = io.BytesIO()
        fig.savefig(buffer, format='png', bbox_inches='tight', dpi=150)
        buffer.seek(0)
        img_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
        plt.close(fig)
        return img_base64
    except Exception as e:
        print(f"Error generating circuit diagram: {e}")
        return None

def statevector_to_bloch_base64(statevector):
    """Convert statevector to Bloch sphere image (for single qubit only)."""
    try:
        if len(statevector) == 2:  # Single qubit
            fig = plot_bloch_multivector(statevector)
            buffer = io.BytesIO()
            fig.savefig(buffer, format='png', bbox_inches='tight', dpi=150)
            buffer.seek(0)
            img_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
            plt.close(fig)
            return img_base64
    except Exception as e:
        print(f"Error generating Bloch sphere: {e}")
    return None

@csrf_exempt
@require_http_methods(["POST"])
def simulate_superdense_coding(request):
    """
    Simulate Superdense Coding protocol.
    Expected POST data: {"bits": "00"} (or "01", "10", "11")
    """
    try:
        data = json.loads(request.body)
        input_bits = data.get('bits', '00')
        
        if input_bits not in ['00', '01', '10', '11']:
            return JsonResponse({'error': 'Invalid bits. Must be 00, 01, 10, or 11'}, status=400)
        
        # Create Superdense Coding circuit
        qc = QuantumCircuit(2, 2)
        
        # Step 1: Create Bell pair (entanglement)
        qc.h(0)  # Hadamard on qubit 0
        qc.cx(0, 1)  # CNOT with qubit 0 as control, qubit 1 as target
        
        # Step 2: Alice encodes her message by applying gates to qubit 0
        if input_bits == '00':
            # Apply Identity (do nothing)
            pass
        elif input_bits == '01':
            # Apply X gate
            qc.x(0)
        elif input_bits == '10':
            # Apply Z gate
            qc.z(0)
        elif input_bits == '11':
            # Apply XZ gates (Z then X)
            qc.z(0)
            qc.x(0)
        
        qc.barrier()  # Visual separator
        
        # Step 3: Bob decodes by applying CNOT then H, then measures
        qc.cx(0, 1)  # CNOT
        qc.h(0)      # Hadamard on qubit 0
        qc.measure(0, 0)  # Measure qubit 0 into classical bit 0
        qc.measure(1, 1)  # Measure qubit 1 into classical bit 1
        
        # Simulate the circuit
        simulator = AerSimulator()
        transpiled_qc = transpile(qc, simulator)
        job = simulator.run(transpiled_qc, shots=1024)
        result = job.result()
        counts = result.get_counts()
        
        # Convert counts to probabilities
        total_shots = sum(counts.values())
        probabilities = {k: v/total_shots for k, v in counts.items()}
        
        # Find the most likely outcome (should be the input bits with high probability)
        decoded_bits = max(counts.keys(), key=counts.get)
        
        # Generate circuit diagram
        circuit_image = circuit_to_base64_png(qc)
        
        return JsonResponse({
            'input_bits': input_bits,
            'decoded_bits': decoded_bits,
            'probabilities': probabilities,
            'circuit_image': circuit_image,
            'success': True
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def simulate_custom_circuit(request):
    """
    Simulate a custom quantum circuit.
    Expected POST data: {"gates": [{"gate": "h", "qubit": 0}, {"gate": "cx", "control": 0, "target": 1}]}
    """
    try:
        data = json.loads(request.body)
        gates = data.get('gates', [])
        
        if not gates:
            return JsonResponse({'error': 'No gates provided'}, status=400)
        
        # Determine number of qubits needed
        max_qubit = 0
        for gate_info in gates:
            if 'qubit' in gate_info:
                max_qubit = max(max_qubit, gate_info['qubit'])
            if 'control' in gate_info:
                max_qubit = max(max_qubit, gate_info['control'])
            if 'target' in gate_info:
                max_qubit = max(max_qubit, gate_info['target'])
        
        num_qubits = max_qubit + 1
        qc = QuantumCircuit(num_qubits)
        
        # Add gates to circuit
        for gate_info in gates:
            gate = gate_info.get('gate', '').lower()
            
            if gate == 'h':
                qubit = gate_info.get('qubit', 0)
                qc.h(qubit)
            elif gate == 'x':
                qubit = gate_info.get('qubit', 0)
                qc.x(qubit)
            elif gate == 'z':
                qubit = gate_info.get('qubit', 0)
                qc.z(qubit)
            elif gate == 'y':
                qubit = gate_info.get('qubit', 0)
                qc.y(qubit)
            elif gate == 'cx' or gate == 'cnot':
                control = gate_info.get('control', 0)
                target = gate_info.get('target', 1)
                qc.cx(control, target)
            elif gate == 's':
                qubit = gate_info.get('qubit', 0)
                qc.s(qubit)
            elif gate == 't':
                qubit = gate_info.get('qubit', 0)
                qc.t(qubit)
            else:
                return JsonResponse({'error': f'Unsupported gate: {gate}'}, status=400)
        
        # Get statevector
        statevector = Statevector(qc)
        statevector_dict = {}
        for i, amplitude in enumerate(statevector.data):
            if abs(amplitude) > 1e-10:  # Only include non-zero amplitudes
                basis_state = format(i, f'0{num_qubits}b')
                statevector_dict[basis_state] = {
                    'real': float(amplitude.real),
                    'imag': float(amplitude.imag),
                    'magnitude': float(abs(amplitude)),
                    'probability': float(abs(amplitude)**2)
                }
        
        # Simulate measurements
        qc_measure = qc.copy()
        qc_measure.measure_all()
        
        simulator = AerSimulator()
        transpiled_qc = transpile(qc_measure, simulator)
        job = simulator.run(transpiled_qc, shots=1024)
        result = job.result()
        counts = result.get_counts()
        
        # Convert counts to probabilities
        total_shots = sum(counts.values())
        measurement_probabilities = {k: v/total_shots for k, v in counts.items()}
        
        # Generate circuit diagram
        circuit_image = circuit_to_base64_png(qc)
        
        # Generate Bloch sphere for single qubit
        bloch_image = None
        if num_qubits == 1:
            bloch_image = statevector_to_bloch_base64(statevector)
        
        return JsonResponse({
            'num_qubits': num_qubits,
            'statevector': statevector_dict,
            'measurement_probabilities': measurement_probabilities,
            'circuit_image': circuit_image,
            'bloch_image': bloch_image,
            'success': True
        })
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)