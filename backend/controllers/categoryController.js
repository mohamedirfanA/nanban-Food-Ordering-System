const Category = require('../models/Category');

let publicCategoriesCache = null;
let adminCategoriesCache = null;
let categoryImageCache = new Map();
let categoryCacheVersion = Date.now();

const invalidateCategoryCache = () => {
  publicCategoriesCache = null;
  adminCategoriesCache = null;
  categoryImageCache.clear();
  categoryCacheVersion = Date.now();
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

const serializeCategory = (cat) => {
  if (cat && typeof cat.image === 'string' && cat.image.startsWith('data:image/')) {
    const id = String(cat._id);
    if (!categoryImageCache.has(id)) {
      const parsed = parseDataUrl(cat.image);
      if (parsed) categoryImageCache.set(id, parsed);
    }
    return {
      ...cat,
      image: `/api/categories/${id}/image?v=${categoryCacheVersion}`,
    };
  }
  return cat;
};

// Public: list active categories sorted by order then name
exports.listPublic = async (req, res) => {
  try {
    res.set('Cache-Control', 'no-cache, must-revalidate');
    if (publicCategoriesCache) {
      return res.json(publicCategoriesCache);
    }
    const cats = await Category.find({ active: true }).sort({ order: 1, name: 1 }).lean();
    publicCategoriesCache = cats.map(serializeCategory);
    res.json(publicCategoriesCache);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin: list all categories
exports.listAll = async (req, res) => {
  try {
    res.set('Cache-Control', 'no-cache, must-revalidate');
    if (adminCategoriesCache) {
      return res.json(adminCategoriesCache);
    }
    const cats = await Category.find({}).sort({ order: 1, name: 1 }).lean();
    adminCategoriesCache = cats.map(serializeCategory);
    res.json(adminCategoriesCache);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Public: serve cached category image
exports.getCategoryImage = async (req, res) => {
  try {
    const id = req.params.id;
    let cached = categoryImageCache.get(id);
    if (!cached) {
      const cat = await Category.findById(id).select('image').lean();
      if (!cat || !cat.image) {
        return res.status(404).json({ message: 'Image not found' });
      }
      if (typeof cat.image === 'string' && cat.image.startsWith('data:image/')) {
        cached = parseDataUrl(cat.image);
        if (cached) categoryImageCache.set(id, cached);
      } else {
        return res.redirect(cat.image);
      }
    }
    if (!cached) {
      return res.status(404).json({ message: 'Invalid image data' });
    }
    res.set('Content-Type', cached.contentType);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(cached.buffer);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin: create category
exports.create = async (req, res) => {
  try {
    let { name, key, order, active, description, image } = req.body;

    const activeSource = typeof active !== 'undefined' ? active : req.body.isActive;
    if (typeof activeSource === 'undefined' || activeSource === null || activeSource === '') {
      active = true;
    } else {
      active = activeSource === 'true' || activeSource === true;
    }

    if (!key && name) {
      key = name.toLowerCase().trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-');
    }

    if (order === undefined || order === null || order === '') {
      const last = await Category.findOne({}).sort({ order: -1 }).lean();
      order = ((last && typeof last.order === 'number') ? last.order : 0) + 1;
    }

    const cat = await Category.create({ name, key, order, active, image, description });
    invalidateCategoryCache();
    res.status(201).json(serializeCategory(cat.toObject()));
  } catch (e) {
    console.error('Error creating category:', e);
    if (e && e.code === 11000) {
      const field = Object.keys(e.keyPattern || {})[0] || 'value';
      return res.status(400).json({ message: `Category ${field} must be unique` });
    }
    res.status(400).json({ message: e.message || 'Create failed' });
  }
};

// Admin: update category
exports.update = async (req, res) => {
  try {
    const updates = { ...req.body };

    if (Object.prototype.hasOwnProperty.call(updates, 'isActive')) {
      updates.active = updates.isActive === 'true' || updates.isActive === true;
      delete updates.isActive;
    }
    if (Object.prototype.hasOwnProperty.call(updates, 'active')) {
      updates.active = updates.active === 'true' || updates.active === true;
    }

    if (req.body.image !== undefined) {
      if (typeof req.body.image === 'string' && req.body.image.startsWith('/api/categories/')) {
        delete updates.image;
      } else {
        updates.image = req.body.image;
      }
    }
    const cat = await Category.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!cat) return res.status(404).json({ message: 'Not found' });
    invalidateCategoryCache();
    res.json(serializeCategory(cat.toObject()));
  } catch (e) {
    res.status(400).json({ message: e.message || 'Update failed' });
  }
};

// Admin: toggle active status
exports.toggleActive = async (req, res) => {
  try {
    const source = req.body.active;
    const active = source === 'true' || source === true;
    const cat = await Category.findByIdAndUpdate(
      req.params.id,
      { active },
      { new: true }
    );
    if (!cat) return res.status(404).json({ message: 'Not found' });
    invalidateCategoryCache();
    res.json(serializeCategory(cat.toObject()));
  } catch (e) {
    res.status(400).json({ message: e.message || 'Update failed' });
  }
};

// Admin: delete category
exports.remove = async (req, res) => {
  try {
    const cat = await Category.findByIdAndDelete(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Not found' });
    invalidateCategoryCache();
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ message: e.message || 'Delete failed' });
  }
};
