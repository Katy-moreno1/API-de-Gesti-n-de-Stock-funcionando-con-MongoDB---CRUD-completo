const mongoose = require('mongoose');

const productoSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre del producto es requerido'],
    trim: true,
    maxlength: [100, 'El nombre no puede tener más de 100 caracteres']
  },
  descripcion: {
    type: String,
    required: [true, 'La descripción es requerida'],
    trim: true,
    maxlength: [500, 'La descripción no puede tener más de 500 caracteres']
  },
  precio: {
    type: Number,
    required: [true, 'El precio es requerido'],
    min: [0, 'El precio no puede ser negativo']
  },
  stock: {
    type: Number,
    required: [true, 'El stock es requerido'],
    min: [0, 'El stock no puede ser negativo'],
    default: 0
  },
  categoria: {
    type: String,
    required: [true, 'La categoría es requerida'],
    enum: {
      values: ['Electrónicos', 'Ropa', 'Hogar', 'Deportes', 'Juguetes', 'Otros'],
      message: 'Categoría no válida'
    }
  },
  estado: {
    type: String,
    enum: {
      values: ['Disponible', 'Agotado', 'Descontinuado'],
      message: 'Estado no válido'
    },
    default: 'Disponible'
  },
  fecha_creacion: {
    type: Date,
    default: Date.now
  },
  proveedor: {
    type: String,
    trim: true,
    maxlength: [100, 'El nombre del proveedor no puede tener más de 100 caracteres']
  }
}, {
  timestamps: true
});

// Índice para búsquedas más eficientes
productoSchema.index({ nombre: 'text', descripcion: 'text' });

module.exports = mongoose.model('Producto', productoSchema);