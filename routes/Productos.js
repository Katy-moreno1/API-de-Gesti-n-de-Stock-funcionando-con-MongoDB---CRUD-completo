const express = require('express');
const router = express.Router();
const Producto = require('../models/Producto');

// GET /api/productos - Listar todos los productos (con filtro opcional por estado)
router.get('/', async (req, res) => {
  try {
    const { estado, categoria } = req.query;
    
    // Construir filtro
    const filtro = {};
    if (estado) filtro.estado = estado;
    if (categoria) filtro.categoria = categoria;

    const productos = await Producto.find(filtro).sort({ fecha_creacion: -1 });
    
    res.json({
      success: true,
      count: productos.length,
      data: productos
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error al obtener los productos: ' + error.message
    });
  }
});

// GET /api/productos/:id - Obtener un producto por ID
router.get('/:id', async (req, res) => {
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
      data: producto
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error al obtener el producto: ' + error.message
    });
  }
});

// POST /api/productos - Crear un nuevo producto
router.post('/', async (req, res) => {
  try {
    const producto = new Producto(req.body);
    const productoGuardado = await producto.save();
    
    res.status(201).json({
      success: true,
      data: productoGuardado
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const mensajesError = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        error: mensajesError.join(', ')
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Error al crear el producto: ' + error.message
    });
  }
});

// PUT /api/productos/:id - Actualizar un producto existente
router.put('/:id', async (req, res) => {
  try {
    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      req.body,
      { 
        new: true, // Devuelve el documento actualizado
        runValidators: true // Ejecuta las validaciones del schema
      }
    );
    
    if (!producto) {
      return res.status(404).json({
        success: false,
        error: 'Producto no encontrado'
      });
    }
    
    res.json({
      success: true,
      data: producto
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const mensajesError = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        error: mensajesError.join(', ')
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Error al actualizar el producto: ' + error.message
    });
  }
});

// DELETE /api/productos/:id - Eliminar un producto
router.delete('/:id', async (req, res) => {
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
      message: 'Producto eliminado correctamente',
      data: producto
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error al eliminar el producto: ' + error.message
    });
  }
});

module.exports = router;