const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');

// GET /tools - Fetch all tools
router.get('/tools', async (req, res) => {
  try {
    const tools = await prisma.tool.findMany({
      orderBy: { id: 'asc' },
    });
    res.json(tools);
  } catch (error) {
    console.error('Error fetching tools:', error);
    res.status(500).json({ message: 'Unable to fetch tools.' });
  }
});

// POST /tools - Create and persist a tool
router.post('/tools', async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const description = typeof req.body.description === 'string'
    ? req.body.description.trim()
    : '';

  if (!name || !description) {
    return res.status(400).json({
      message: 'Tool name and description are required.',
    });
  }

  try {
    const tool = await prisma.tool.create({
      data: { name, description, isAvailable: true },
    });
    return res.status(201).json(tool);
  } catch (error) {
    console.error('Error creating tool:', error);
    return res.status(500).json({ message: 'Unable to create tool.' });
  }
});

// PATCH /tools/:id - Borrow/Return tool
router.patch('/tools/:id', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);

  if (!Number.isInteger(id)) {
    return res.status(400).json({ message: 'Tool ID must be a number.' });
  }

  try {
    const existingTool = await prisma.tool.findUnique({ where: { id } });

    if (!existingTool) {
      return res.status(404).json({ message: 'Tool not found.' });
    }

    const requestedAvailability = req.body.isAvailable;
    const isAvailable = typeof requestedAvailability === 'boolean'
      ? requestedAvailability
      : !existingTool.isAvailable;

    const updatedTool = await prisma.tool.update({
      where: { id },
      data: { isAvailable },
    });

    return res.json(updatedTool);
  } catch (error) {
    console.error('Error updating tool:', error);
    return res.status(500).json({ message: 'Unable to update tool.' });
  }
});

module.exports = router;
