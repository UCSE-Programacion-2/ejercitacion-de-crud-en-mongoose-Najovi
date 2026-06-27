const express = require('express');
const { mongoose, connectDB, closeDB, Equipo } = require('./src/mongoose');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get('/equipos', async (req, res) => {
    const equipos = await Equipo.find();
    res.status(200).json(equipos);
});

app.get('/equipos/buscar', async (req, res) => {
    const { tecnico } = req.query;
    const equipos = await Equipo.find({ tecnico: { $regex: tecnico, $options: 'i' } });
    res.status(200).json(equipos);
});

app.get('/equipos/:id', async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'ID inválido' });
    }
    const equipo = await Equipo.findById(id);
    if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' });
    res.status(200).json(equipo);
});

app.post('/equipos', async (req, res) => {
    try {
        const nuevoEquipo = new Equipo(req.body);
        await nuevoEquipo.save();
        res.status(201).json(nuevoEquipo);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/equipos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'ID inválido' });
        }
        const temporal = new Equipo(req.body);
        await temporal.validate();
        const actualizado = await Equipo.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
        if (!actualizado) return res.status(404).json({ error: 'Equipo no encontrado' });
        res.status(200).json(actualizado);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/equipos/:id', async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'ID inválido' });
    }
    const eliminado = await Equipo.findByIdAndDelete(id);
    if (!eliminado) return res.status(404).json({ error: 'Equipo no encontrado' });
    res.status(200).json({ message: 'Equipo eliminado' });
});

if (require.main === module) {
    connectDB().then(() => {
        app.listen(PORT, () => {
            console.log(`Servidor escuchando en http://localhost:${PORT}`);
        });
    });
}

module.exports = { app, closeDB, connectDB };
