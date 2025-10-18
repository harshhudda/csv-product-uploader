import Product from '../models/product.model.js';
import { Op } from 'sequelize';

export const getProducts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const totalProducts = await Product.count();

        const products = await Product.findAll({
            limit,
            offset,
            attributes: { exclude: ['createdAt', 'updatedAt'] }
        });

        res.status(200).json({
            products,
            meta: { total: totalProducts, page, limit }
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const searchProducts = async (req, res) => {
    try {
        const { brand, color, minPrice, maxPrice, page = 1, limit = 10 } = req.query;

        const where = {};

        if (brand) {
            where.brand = { [Op.like]: `%${brand}%` };
        }
        if (color) {
            where.color = { [Op.like]: `%${color}%` };
        }

        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice) {
                where.price[Op.gte] = Number(minPrice);
            }
            if (maxPrice) {
                where.price[Op.lte] = Number(maxPrice);
            }
        }

        const offset = (page - 1) * limit;
        const total = await Product.count({ where });

        const products = await Product.findAll({
            where,
            limit: Number(limit),
            offset,
            attributes: { exclude: ['createdAt', 'updatedAt'] }
        });

        res.status(200).json({
            products,
            meta: { total, page: Number(page), limit: Number(limit) }
        });
    } catch (error) {
        console.error('Error searching products:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};