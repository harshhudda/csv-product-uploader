import { jest } from '@jest/globals';
import { Op } from 'sequelize';

// mock the model before importing controllers
jest.unstable_mockModule('../src/models/product.model.js', () => ({
    __esModule: true,
    default: {
        count: jest.fn(),
        findAll: jest.fn()
    }
}));

const ProductModule = await import('../src/models/product.model.js');
const Product = ProductModule.default;
const { getProducts, searchProducts } = await import('../src/controllers/product.controller.js');

const createRes = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

beforeEach(() => {
    Product.count.mockReset();
    Product.findAll.mockReset();
});

describe('product.controller - getProducts', () => {
    test('returns products with default pagination', async () => {
        const sampleProducts = [{ sku: 'A', name: 'Prod A' }, { sku: 'B', name: 'Prod B' }];
        Product.count.mockResolvedValue(2);
        Product.findAll.mockResolvedValue(sampleProducts);

        const req = { query: {} };
        const res = createRes();

        await getProducts(req, res);

        expect(Product.count).toHaveBeenCalledTimes(1);
        expect(Product.findAll).toHaveBeenCalledWith({
            limit: 10,
            offset: 0,
            attributes: { exclude: ['createdAt', 'updatedAt'] }
        });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            products: sampleProducts,
            meta: { total: 2, page: 1, limit: 10 }
        });
    });

    test('applies custom page and limit', async () => {
        Product.count.mockResolvedValue(12);
        Product.findAll.mockResolvedValue([]);

        const req = { query: { page: '2', limit: '5' } };
        const res = createRes();

        await getProducts(req, res);

        expect(Product.findAll).toHaveBeenCalledWith({
            limit: 5,
            offset: 5,
            attributes: { exclude: ['createdAt', 'updatedAt'] }
        });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            products: [],
            meta: { total: 12, page: 2, limit: 5 }
        });
    });

    test('handles errors and returns 500', async () => {
        Product.count.mockImplementation(() => { throw new Error('DB down'); });

        const req = { query: {} };
        const res = createRes();

        await getProducts(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ message: 'Internal server error' });
    });
});

describe('product.controller - searchProducts', () => {
    test('filters by brand and price range', async () => {
        const sample = [{ sku: 'D1', name: 'Dress' }];
        Product.count.mockResolvedValue(1);
        Product.findAll.mockResolvedValue(sample);

        const req = { query: { brand: 'BloomWear', minPrice: '500', maxPrice: '2500' } };
        const res = createRes();

        await searchProducts(req, res);

        const calledArgs = Product.findAll.mock.calls[0][0];
        expect(calledArgs.where).toBeDefined();
        expect(calledArgs.where.brand[Op.like]).toBe('%BloomWear%');
        expect(calledArgs.where.price[Op.gte]).toBe(500);
        expect(calledArgs.where.price[Op.lte]).toBe(2500);

        expect(Product.count).toHaveBeenCalledWith(expect.objectContaining({ where: expect.any(Object) }));

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            products: sample,
            meta: { total: 1, page: 1, limit: 10 }
        });
    });

    test('filters by color and applies pagination', async () => {
        Product.count.mockResolvedValue(3);
        Product.findAll.mockResolvedValue([{ sku: 'C1' }]);

        const req = { query: { color: 'Red', page: '2', limit: '1' } };
        const res = createRes();

        await searchProducts(req, res);

        const calledArgs = Product.findAll.mock.calls[0][0];
        expect(calledArgs.limit).toBe(1);
        expect(calledArgs.offset).toBe(1);
        expect(calledArgs.where.color[Op.like]).toBe('%Red%');

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            products: [{ sku: 'C1' }],
            meta: { total: 3, page: 2, limit: 1 }
        });
    });

    test('handles errors and returns 500', async () => {
        Product.count.mockImplementation(() => { throw new Error('DB fail'); });

        const req = { query: {} };
        const res = createRes();

        await searchProducts(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ message: 'Internal server error' });
    });
});