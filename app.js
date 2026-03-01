const express = require('express');
const app = express();
const port = 3000;

// Middleware для парсинга JSON
app.use(express.json());

// Middleware для статических файлов (для клиентской части)
app.use(express.static('public'));

// Логирование запросов (пользовательское middleware)
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Начальные данные товаров
let products = [
    { id: 1, name: 'Ноутбук ASUS', price: 75000 },
    { id: 2, name: 'Смартфон Samsung', price: 45000 },
    { id: 3, name: 'Наушники Sony', price: 8500 },
    { id: 4, name: 'Клавиатура Logitech', price: 3500 },
    { id: 5, name: 'Мышь Microsoft', price: 2500 }
];

// ============ ГЛАВНАЯ СТРАНИЦА ============
app.get('/', (req, res) => {
    res.send(`
        <h1>API управления товарами</h1>
        <p>Доступные endpoints:</p>
        <ul>
            <li><strong>GET /products</strong> - получить все товары</li>
            <li><strong>GET /products/:id</strong> - получить товар по ID</li>
            <li><strong>POST /products</strong> - создать новый товар</li>
            <li><strong>PUT /products/:id</strong> - полностью обновить товар</li>
            <li><strong>PATCH /products/:id</strong> - частично обновить товар</li>
            <li><strong>DELETE /products/:id</strong> - удалить товар</li>
        </ul>
        <p>Для тестирования используйте Postman или curl</p>
    `);
});

// ============ CRUD ОПЕРАЦИИ ДЛЯ ТОВАРОВ ============

// GET /products - получить все товары
app.get('/products', (req, res) => {
    // Добавим возможность фильтрации по минимальной и максимальной цене
    const { minPrice, maxPrice } = req.query;
    
    let filteredProducts = [...products];
    
    if (minPrice) {
        filteredProducts = filteredProducts.filter(p => p.price >= Number(minPrice));
    }
    
    if (maxPrice) {
        filteredProducts = filteredProducts.filter(p => p.price <= Number(maxPrice));
    }
    
    res.json({
        success: true,
        count: filteredProducts.length,
        data: filteredProducts
    });
});

// GET /products/:id - получить товар по ID
app.get('/products/:id', (req, res) => {
    const id = Number(req.params.id);
    const product = products.find(p => p.id === id);
    
    if (!product) {
        return res.status(404).json({
            success: false,
            message: `Товар с ID ${id} не найден`
        });
    }
    
    res.json({
        success: true,
        data: product
    });
});

// POST /products - создать новый товар
app.post('/products', (req, res) => {
    const { name, price } = req.body;
    
    // Валидация входных данных
    if (!name || !price) {
        return res.status(400).json({
            success: false,
            message: 'Необходимо указать название (name) и стоимость (price) товара'
        });
    }
    
    if (typeof price !== 'number' || price <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Стоимость должна быть положительным числом'
        });
    }
    
    // Создаем новый товар с уникальным ID
    const newProduct = {
        id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
        name: name.trim(),
        price: price
    };
    
    products.push(newProduct);
    
    res.status(201).json({
        success: true,
        message: 'Товар успешно создан',
        data: newProduct
    });
});

// PUT /products/:id - полностью обновить товар
app.put('/products/:id', (req, res) => {
    const id = Number(req.params.id);
    const { name, price } = req.body;
    const productIndex = products.findIndex(p => p.id === id);
    
    if (productIndex === -1) {
        return res.status(404).json({
            success: false,
            message: `Товар с ID ${id} не найден`
        });
    }
    
    // Валидация
    if (!name || !price) {
        return res.status(400).json({
            success: false,
            message: 'Для полного обновления необходимо указать название (name) и стоимость (price)'
        });
    }
    
    if (typeof price !== 'number' || price <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Стоимость должна быть положительным числом'
        });
    }
    
    // Полное обновление товара
    products[productIndex] = {
        id: id,
        name: name.trim(),
        price: price
    };
    
    res.json({
        success: true,
        message: 'Товар полностью обновлен',
        data: products[productIndex]
    });
});

// PATCH /products/:id - частично обновить товар
app.patch('/products/:id', (req, res) => {
    const id = Number(req.params.id);
    const { name, price } = req.body;
    const product = products.find(p => p.id === id);
    
    if (!product) {
        return res.status(404).json({
            success: false,
            message: `Товар с ID ${id} не найден`
        });
    }
    
    // Частичное обновление
    if (name !== undefined) {
        if (typeof name !== 'string' || name.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Название должно быть непустой строкой'
            });
        }
        product.name = name.trim();
    }
    
    if (price !== undefined) {
        if (typeof price !== 'number' || price <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Стоимость должна быть положительным числом'
            });
        }
        product.price = price;
    }
    
    res.json({
        success: true,
        message: 'Товар обновлен',
        data: product
    });
});

// DELETE /products/:id - удалить товар
app.delete('/products/:id', (req, res) => {
    const id = Number(req.params.id);
    const productIndex = products.findIndex(p => p.id === id);
    
    if (productIndex === -1) {
        return res.status(404).json({
            success: false,
            message: `Товар с ID ${id} не найден`
        });
    }
    
    // Удаляем товар
    const deletedProduct = products[productIndex];
    products.splice(productIndex, 1);
    
    res.json({
        success: true,
        message: `Товар "${deletedProduct.name}" удален`,
        data: deletedProduct
    });
});

// ============ ОБРАБОТКА ОШИБОК ============

// Middleware для обработки несуществующих маршрутов
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Маршрут ${req.method} ${req.url} не найден`
    });
});

// Middleware для обработки ошибок сервера
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Внутренняя ошибка сервера'
    });
});

// Запуск сервера
app.listen(port, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${port}`);
    console.log(`📦 Доступные endpoints:`);
    console.log(`   GET    /products`);
    console.log(`   GET    /products/:id`);
    console.log(`   POST   /products`);
    console.log(`   PUT    /products/:id`);
    console.log(`   PATCH  /products/:id`);
    console.log(`   DELETE /products/:id`);
});