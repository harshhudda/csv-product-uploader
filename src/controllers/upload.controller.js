import fs from 'fs';
import Product from '../models/product.model.js';
import { parse } from 'csv-parse/sync';

export const uploadCSV = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    let storedCount = 0;
    const failed = [];

    try {
        const csvData = fs.readFileSync(req.file.path, 'utf8');
        const records = parse(csvData, { columns: true, skip_empty_lines: true, trim: true });

        const seenSkus = new Set();
        const validRows = [];

        for (const [i, row] of records.entries()) {
            const rowNum = i + 1;
            const sku = row.sku?.toString().trim();
            const name = row.name?.toString().trim();
            const brand = row.brand?.toString().trim();
            const color = row.color?.toString().trim() || null;
            const size = row.size?.toString().trim() || null;
            const mrpRaw = row.mrp?.toString().trim();
            const priceRaw = row.price?.toString().trim();
            const quantityRaw = row.quantity?.toString().trim() || '0';

            if (!sku || !name || !brand || !mrpRaw || !priceRaw) {
                failed.push({ row: rowNum, error: 'Missing required fields' });
                continue;
            }

            if (seenSkus.has(sku)) {
                failed.push({ row: rowNum, error: 'Duplicate SKU in file' });
                continue;
            }

            const mrp = Number(mrpRaw);
            const price = Number(priceRaw);
            const quantity = Number(quantityRaw);

            if (Number.isNaN(mrp) || Number.isNaN(price)) {
                failed.push({ row: rowNum, error: 'Invalid mrp or price' });
                continue;
            }

            if (price > mrp) {
                failed.push({ row: rowNum, error: 'price must be ≤ mrp' });
                continue;
            }

            if (!Number.isInteger(quantity) || quantity < 0) {
                failed.push({ row: rowNum, error: 'Quantity must be an integer ≥ 0' });
                continue;
            }

            seenSkus.add(sku);
            validRows.push({ sku, name, brand, color, size, mrp, price, quantity });
        }

        for (const row of validRows) {
            try {
                const [instance, created] = await Product.findOrCreate({
                    where: { sku: row.sku },
                    defaults: row
                });
                if (created) storedCount++;
            } catch (err) {
                failed.push({ sku: row.sku, error: err.message });
            }
        }

        res.status(200).json({
            stored: storedCount,
            failed
        });
    } catch (error) {
        console.error('Error processing CSV file:', error);
        res.status(500).json({ message: 'Internal server error' });
    } finally {
        try {
            fs.unlinkSync(req.file.path);
        } catch (e) {
            // swallow
        }
    }
};