const FoodItem = require('../models/FoodItem');
const path = require('path');
const fs = require('fs');

let publicMenuCache = null;
let adminMenuCache = null;
let imageCache = new Map();
let menuCacheVersion = Date.now();

const invalidateMenuCache = () => {
    publicMenuCache = null;
    adminMenuCache = null;
    imageCache.clear();
    menuCacheVersion = Date.now();
};

const parseDataUrl = (dataUrl) => {
    if (typeof dataUrl !== 'string') return null;
    const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/s);
    if (!match) return null;
    return {
        contentType: match[1],
        buffer: Buffer.from(match[2], 'base64'),
    };
};

const serializeMenuItem = (item) => {
    if (item && typeof item.image === 'string' && item.image.startsWith('data:image/')) {
        const id = String(item._id);
        if (!imageCache.has(id)) {
            const parsed = parseDataUrl(item.image);
            if (parsed) imageCache.set(id, parsed);
        }
        return {
            ...item,
            image: `/api/menu/${id}/image?v=${menuCacheVersion}`,
        };
    }
    return item;
};

const parseBooleanLike = (value, defaultValue) => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
        const v = value.trim().toLowerCase();
        if (v === 'true') return true;
        if (v === 'false') return false;
    }
    if (typeof value === 'number') {
        if (value === 1) return true;
        if (value === 0) return false;
    }
    return defaultValue;
};

// @desc    Get all food items for customers
// @route   GET /api/menu
// @access  Public
// Note: we return all items and let the frontend decide how to display
// items that are currently unavailable (e.g. greyed out, disabled).
exports.getMenu = async (req, res) => {
    try {
        res.set('Cache-Control', 'no-cache, must-revalidate');
        if (publicMenuCache) {
            return res.json(publicMenuCache);
        }
        const items = await FoodItem.find({}).lean();
        publicMenuCache = items.map(serializeMenuItem);
        res.json(publicMenuCache);
    } catch (err) {
        console.error('Error fetching menu:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all food items (admin)
// @route   GET /api/menu/all
// @access  Private/Admin
exports.getAllMenuItems = async (req, res) => {
    try {
        res.set('Cache-Control', 'no-cache, must-revalidate');
        if (adminMenuCache) {
            return res.json(adminMenuCache);
        }
        const items = await FoodItem.find({}).lean();
        adminMenuCache = items.map(serializeMenuItem);
        res.json(adminMenuCache);
    } catch (err) {
        console.error('Error fetching all menu items:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Serve cached menu item image
// @route   GET /api/menu/:id/image
// @access  Public
exports.getMenuItemImage = async (req, res) => {
    try {
        const id = req.params.id;
        let cached = imageCache.get(id);
        if (!cached) {
            const item = await FoodItem.findById(id).select('image').lean();
            if (!item || !item.image) {
                return res.status(404).json({ message: 'Image not found' });
            }
            if (typeof item.image === 'string' && item.image.startsWith('data:image/')) {
                cached = parseDataUrl(item.image);
                if (cached) imageCache.set(id, cached);
            } else {
                return res.redirect(item.image);
            }
        }
        if (!cached) {
            return res.status(404).json({ message: 'Invalid image data' });
        }
        res.set('Content-Type', cached.contentType);
        res.set('Cache-Control', 'public, max-age=86400');
        res.send(cached.buffer);
    } catch (err) {
        console.error('Error serving menu item image:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create a food item
// @route   POST /api/menu
// @access  Private/Admin
exports.createMenuItem = async (req, res) => {
    try {
        console.log("Received data:", req.body);
        const { name, description, price, category, isAvailable, availabilityType, scheduleStart, scheduleEnd, image } = req.body;

        const newItem = new FoodItem({
            name,
            description,
            price,
            category,
            image,
            isAvailable: parseBooleanLike(isAvailable, true),
            availabilityType: availabilityType || 'always',
            scheduleStart: scheduleStart || undefined,
            scheduleEnd: scheduleEnd || undefined,
        });

        const item = await newItem.save();
        invalidateMenuCache();
        res.status(201).json(serializeMenuItem(item.toObject()));
    } catch (err) {
        console.error('MongoDB Save Error:', err);
        res.status(500).json({ message: 'Database error', error: err.message });
    }
};

// @desc    Update a food item
// @route   PUT /api/menu/:id
// @access  Private/Admin
exports.updateMenuItem = async (req, res) => {
    try {
        console.log("Received data:", req.body);
        const { name, description, price, category, isAvailable, availabilityType, scheduleStart, scheduleEnd, image } = req.body;
        const updateFields = {
            name,
            description,
            price,
            category,
            isAvailable: parseBooleanLike(isAvailable, true),
            availabilityType,
            scheduleStart,
            scheduleEnd,
        };
        if (image !== undefined && !(typeof image === 'string' && image.startsWith('/api/menu/'))) {
            updateFields.image = image;
        }

        const item = await FoodItem.findByIdAndUpdate(
            req.params.id,
            { $set: updateFields },
            { new: true }
        );

        if (!item) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        invalidateMenuCache();
        res.json(serializeMenuItem(item.toObject()));
    } catch (err) {
        console.error('MongoDB Save Error:', err);
        res.status(500).json({ message: 'Database error', error: err.message });
    }
};

// @desc    Delete a food item
// @route   DELETE /api/menu/:id
// @access  Private/Admin
exports.deleteMenuItem = async (req, res) => {
    try {
        const item = await FoodItem.findById(req.params.id);
        
        if (!item) {
            return res.status(404).json({ message: 'Menu item not found' });
        }

        await FoodItem.findByIdAndDelete(req.params.id);
        invalidateMenuCache();
        res.json({ message: 'Menu item removed' });
    } catch (err) {
        console.error('Error deleting menu item:', err);
        res.status(500).json({ message: 'Server error' });
    }
};
