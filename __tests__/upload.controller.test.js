import { jest } from '@jest/globals';
import fs from 'fs';

// prepare mocks before importing upload controller
jest.unstable_mockModule('../src/models/product.model.js', () => ({
    __esModule: true,
    default: {
        findOrCreate: jest.fn()
    }
}));

jest.unstable_mockModule('csv-parse/sync', () => ({
    __esModule: true,
    parse: jest.fn()
}));

const ProductModule = await import('../src/models/product.model.js');
const Product = ProductModule.default;
const { parse } = await import('csv-parse/sync');
const { uploadCSV } = await import('../src/controllers/upload.controller.js');

const createRes = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

beforeEach(() => {
    Product.findOrCreate.mockReset();
    parse.mockReset();
    jest.restoreAllMocks();
});

test('uploadCSV stores valid rows and reports failed rows, and deletes file', async () => {
    parse.mockReturnValue([
        { sku: 'SKU1', name: 'Item 1', brand: 'B1', color: 'Red', size: 'M', mrp: '100', price: '90', quantity: '5' },
        { sku: 'SKU2', name: 'Item 2', brand: 'B2', color: 'Blue', size: 'L', mrp: '200', price: '250', quantity: '3' },
        { sku: '', name: '', brand: '', color: '', size: '', mrp: '', price: '', quantity: '' }
    ]);

    const unlinkSpy = jest.spyOn(fs, 'unlinkSync').mockImplementation(() => { });
    jest.spyOn(fs, 'readFileSync').mockImplementation(() => 'csvdata');

    Product.findOrCreate
        .mockResolvedValueOnce([{}, true])
        .mockResolvedValueOnce([{}, true]);

    const req = { file: { path: '/tmp/upload.csv' } };
    const res = createRes();

    await uploadCSV(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    const payload = res.json.mock.calls[0][0];
    expect(typeof payload.stored).toBe('number');
    expect(Array.isArray(payload.failed)).toBe(true);
    expect(unlinkSpy).toHaveBeenCalledWith('/tmp/upload.csv');
});

test('uploadCSV handles DB error per-row and reports failures, still deletes file', async () => {
    parse.mockReturnValue([
        { sku: 'SKU3', name: 'Item 3', brand: 'B3', color: 'G', size: 'S', mrp: '150', price: '120', quantity: '2' }
    ]);

    jest.spyOn(fs, 'readFileSync').mockImplementation(() => 'csvdata');
    const unlinkSpy = jest.spyOn(fs, 'unlinkSync').mockImplementation(() => { });

    Product.findOrCreate.mockImplementation(() => { throw new Error('unique constraint'); });

    const req = { file: { path: '/tmp/upload2.csv' } };
    const res = createRes();

    await uploadCSV(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    const payload = res.json.mock.calls[0][0];
    expect(payload.stored).toBe(0);
    expect(payload.failed.length).toBeGreaterThanOrEqual(1);
    expect(unlinkSpy).toHaveBeenCalledWith('/tmp/upload2.csv');
});