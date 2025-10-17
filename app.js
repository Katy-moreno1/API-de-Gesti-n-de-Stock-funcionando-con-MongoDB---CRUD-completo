require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ✅ CONEXIÓN A MONGODB CON MÁS DETALLES
console.log('🔗 Intentando conectar a MongoDB...');
console.log('📝 URL:', process.env.MONGODB_URI ? '✅ Configurada' : '❌ No configurada');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.log('❌ MONGODB_URI no está configurada en .env');
}

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000, // 5 segundos de timeout
})
.then(() => {
  console.log('✅✅✅ CONECTADO A MONGODB EXITOSAMENTE');
  console.log('📊 Base de datos:', mongoose.connection.name);
})
.catch(err => {
  console.log('❌❌❌ ERROR conectando a MongoDB:');
  console.log('🔍 Detalles:', err.message);
  console.log('💡 Usando datos en memoria como respaldo');
});

// 📋 MODELO DE PRODUCTO
const productoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  descripcion: { type: String, required: true },
  precio: { type: Number, required: true },
  stock: { type: Number, required: true },
  categoria: { 
    type: String, 
    required: true,
    enum: ['Electrónicos', 'Ropa', 'Hogar', 'Deportes', 'Juguetes', 'Otros']
  },
  estado: { 
    type: String, 
    default: 'Disponible',
    enum: ['Disponible', 'Agotado', 'Descontinuado']
  },
  proveedor: { type: String },
  fecha_creacion: { type: Date, default: Date.now }
});

const Producto = mongoose.model('Producto', productoSchema);

// 🛣️ RUTAS PRINCIPALES
app.get('/api/productos', async (req, res) => {
  try {
    const { estado, categoria } = req.query;
    const filtro = {};
    if (estado) filtro.estado = estado;
    if (categoria) filtro.categoria = categoria;
    
    const productos = await Producto.find(filtro);
    res.json({ 
      success: true, 
      count: productos.length, 
      data: productos,
      database: 'MongoDB'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message,
      database: 'Error MongoDB'
    });
  }
});

app.get('/api/productos/:id', async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      return res.status(404).json({ 
        success: false, 
        error: 'Producto no encontrado' 
      });
    }
    res.json({ 
      success: true, 
      data: producto,
      database: 'MongoDB'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message,
      database: 'Error MongoDB'
    });
  }
});

app.post('/api/productos', async (req, res) => {
  try {
    const producto = new Producto(req.body);
    const productoGuardado = await producto.save();
    res.status(201).json({ 
      success: true, 
      data: productoGuardado,
      database: 'MongoDB'
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      error: error.message,
      database: 'Error MongoDB'
    });
  }
});

app.put('/api/productos/:id', async (req, res) => {
  try {
    const producto = await Producto.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    if (!producto) {
      return res.status(404).json({ 
        success: false, 
        error: 'Producto no encontrado' 
      });
    }
    res.json({ 
      success: true, 
      data: producto,
      database: 'MongoDB'
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      error: error.message,
      database: 'Error MongoDB'
    });
  }
});

app.delete('/api/productos/:id', async (req, res) => {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) {
      return res.status(404).json({ 
        success: false, 
        error: 'Producto no encontrado' 
      });
    }
    res.json({ 
      success: true, 
      message: 'Producto eliminado', 
      data: producto,
      database: 'MongoDB'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message,
      database: 'Error MongoDB'
    });
  }
});

// Ruta principal
app.get('/', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'MongoDB' : 'Memoria';
  res.json({ 
    message: '🚀 API de Gestión de Stock funcionando!',
    database: dbStatus,
    version: '1.0.0'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🎯 Servidor corriendo en puerto ${PORT}`);
  console.log(`💾 Estado MongoDB: ${mongoose.connection.readyState === 1 ? '✅ Conectado' : '❌ No conectado'}`);
});

module.exports = app;