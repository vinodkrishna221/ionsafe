# 🔬 IonSafe - Quantum Circuit Simulator

A comprehensive Django-based web application that simulates quantum circuits using Qiskit, providing advanced educational tools for quantum computing concepts and protocols.

![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)
![Django](https://img.shields.io/badge/Django-4.2+-green.svg)
![Qiskit](https://img.shields.io/badge/Qiskit-1.0+-purple.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## 🌟 Features

### 📡 Superdense Coding Simulator
- Interactive quantum communication protocol demonstration
- Send 2 classical bits using 1 qubit through quantum entanglement
- Step-by-step analysis with 7 detailed phases
- Real-time circuit visualization with animated qubit movement
- Educational learning tabs with comprehensive explanations

### ⚡ Custom Circuit Builder
- Intuitive drag-and-drop interface for quantum circuit construction
- Support for 7 quantum gates: H, X, Y, Z, S, T, CNOT
- Multi-qubit systems (up to 10 qubits)
- Real-time statevector and probability analysis
- Bloch sphere visualization for single qubits

### 🎨 Advanced Visualization
- SVG-based scalable circuit diagrams
- Animated qubit movement with visual trails
- Professional-quality circuit rendering
- Interactive probability histograms
- Step-by-step quantum state evolution

## 🚀 Quick Start

### Prerequisites
- Python 3.8 or higher
- pip package manager
- Modern web browser with ES6+ support

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/vinodkrishna221/ionsafe.git
cd ionsafe
```

2. **Create virtual environment**
```bash
python -m venv quantum_env
# Windows
quantum_env\Scripts\activate
# macOS/Linux
source quantum_env/bin/activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Run database migrations**
```bash
python manage.py migrate
```

5. **Start development server**
```bash
python manage.py runserver
```

6. **Open your browser**
Navigate to: `http://localhost:8000`

## 🛠️ Technology Stack

- **Backend**: Django 4.2+ with RESTful APIs
- **Quantum Computing**: Qiskit 1.0+ with Aer simulator
- **Visualization**: Matplotlib for circuit diagrams and Bloch spheres
- **Frontend**: Pure HTML5, CSS3, and vanilla JavaScript ES6+
- **Database**: SQLite (development) / PostgreSQL (production)

## 📚 Usage Examples

### Creating Bell States
```python
# Example: Creating entangled qubits
# 1. Switch to Custom Circuit mode
# 2. Add H gate to qubit 0
# 3. Add CNOT gate (control=0, target=1)
# 4. Simulate to see 50% |00⟩ + 50% |11⟩
```

### Superdense Coding Protocol
```python
# Example: Sending classical bits quantumly
# 1. Select "01" from dropdown (Alice's message)
# 2. Click "Simulate Superdense Coding"
# 3. Watch the protocol: Bell pair → Encoding → Decoding → Measurement
# 4. Verify Bob receives "01" with ~100% probability
```

## 🔬 Educational Applications

- **Classroom Demonstrations**: Live quantum computing concepts
- **Laboratory Exercises**: Hands-on quantum circuit design
- **Homework Assignments**: Circuit analysis and prediction
- **Research Projects**: Custom quantum protocol development

## 📖 Documentation

Comprehensive documentation is available in [`PROJECT_DOCUMENTATION.txt`](PROJECT_DOCUMENTATION.txt), covering:

- 🏗️ **System Architecture** - Technical implementation details
- 🔧 **API Documentation** - RESTful endpoint specifications
- 🚀 **Deployment Guide** - Production setup with security
- 📝 **Usage Examples** - Practical quantum computing tutorials
- 🎯 **Best Practices** - Educational and development guidelines

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🐛 Troubleshooting

### Common Issues

**ModuleNotFoundError**
```bash
# Ensure virtual environment is activated and dependencies installed
pip install -r requirements.txt
```

**Port Already in Use**
```bash
# Use different port
python manage.py runserver 8001
```

**Circuit Diagrams Not Displaying**
```bash
# Install matplotlib GUI dependencies
pip install matplotlib[gui]
```

## 🔮 Future Enhancements

- [ ] Additional quantum gates (Toffoli, Fredkin)
- [ ] Quantum algorithms (Grover's, Shor's)
- [ ] Real quantum hardware integration
- [ ] Quantum error correction demonstrations
- [ ] Mobile application development

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Qiskit](https://qiskit.org/) - IBM's quantum computing framework
- [Django](https://www.djangoproject.com/) - The web framework for perfectionists
- [Matplotlib](https://matplotlib.org/) - Publication-quality visualizations
- Quantum computing education resources from [IBM Quantum](https://quantum-computing.ibm.com/)

## 📧 Contact

**Vinod Krishna** - [@vinodkrishna221](https://github.com/vinodkrishna221)

Project Link: [https://github.com/vinodkrishna221/ionsafe](https://github.com/vinodkrishna221/ionsafe)

---

**Happy Quantum Computing!** 🚀✨

*Making quantum computing accessible through interactive education*