const productsBody = document.getElementById('products');
const catalogStatus = document.getElementById('catalog-status');

async function loadProducts() {
    try {
        const response = await fetch('http://localhost:8000/products', {
            cache: 'no-store',
            signal: AbortSignal.timeout(10000)
        });

        if (!response.ok) {
            throw new Error('Ошибка сервера: ' + response.status);
        }

        const result = await response.json();
        if (!Array.isArray(result.data) || !result.data.every(product =>
            product !== null &&
            typeof product.name === 'string' &&
            typeof product.description === 'string' &&
            Number.isFinite(product.price) &&
            product.price >= 0
        )) {
            throw new Error('Неверный формат списка товаров');
        }

        const rows = result.data.map(function (product) {
            const row = document.createElement('tr');
            const name = document.createElement('td');
            const description = document.createElement('td');
            const price = document.createElement('td');

            name.className = 'product-table__cell';
            description.className = 'product-table__cell product-table__cell--center';
            price.className = 'product-table__cell product-table__cell--right';

            name.textContent = product.name;
            description.textContent = product.description;
            price.textContent = product.price.toLocaleString('ru-RU') + ' ₽';

            row.append(name, description, price);
            return row;
        });

        productsBody.replaceChildren(...rows);
        catalogStatus.textContent = result.data.length === 0
            ? 'В каталоге пока нет товаров.'
            : 'Каталог обновлён. Автоматическое обновление каждые 5 минут.';
    } catch (error) {
        catalogStatus.textContent = 'Не удалось обновить каталог. Проверьте запуск сервера. Повторная попытка через 5 минут.';
        console.error('Ошибка загрузки каталога:', error);
    }
}

loadProducts();
setInterval(loadProducts, 5 * 60 * 1000);
