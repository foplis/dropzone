(() => {
  'use strict';

  const DROPZONE = {};

  const CONFIG = {
    storagePrefix: 'dropzone_'
  };

  const initialProducts = [
    {
      id: 1,
      name: 'OVERSIZE BLACK T-SHIRT',
      category: 'T-SHIRTS',
      price: 3490,
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85',
      sizes: ['S', 'M', 'L', 'XL'],
      label: 'BESTSELLER'
    },
    {
      id: 2,
      name: 'ESSENTIAL HOODIE',
      category: 'HOODIES',
      price: 6490,
      image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85',
      sizes: ['S', 'M', 'L', 'XL'],
      label: 'NEW'
    },
    {
      id: 3,
      name: 'STREETWEAR JACKET',
      category: 'OUTERWEAR',
      price: 8990,
      image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85',
      sizes: ['M', 'L', 'XL'],
      label: ''
    },
    {
      id: 4,
      name: 'DAILY OVERSIZED TEE',
      category: 'T-SHIRTS',
      price: 2990,
      image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=85',
      sizes: ['S', 'M', 'L', 'XL'],
      label: ''
    }
  ];

  const Storage = {
    get(key, fallback = null) {
      try {
        const value = localStorage.getItem(CONFIG.storagePrefix + key);
        return value ? JSON.parse(value) : fallback;
      } catch {
        return fallback;
      }
    },

    set(key, value) {
      try {
        localStorage.setItem(CONFIG.storagePrefix + key, JSON.stringify(value));
      } catch (error) {
        console.error('Storage error:', error);
      }
    }
  };

  const State = {
    products: initialProducts,
    cart: Storage.get('cart', []),
    favorites: Storage.get('favorites', []),
    searchQuery: ''
  };

  const UI = {
    updateCartCount() {
      const count = Cart.getCount();

      document.querySelectorAll('.cart-count').forEach(element => {
        element.textContent = count;
      });
    },

    notification(message) {
      let element = document.querySelector('.dz-notification');

      if (!element) {
        element = document.createElement('div');
        element.className = 'dz-notification';
        document.body.appendChild(element);
      }

      element.textContent = message;
      element.classList.add('is-visible');

      clearTimeout(element.timeout);

      element.timeout = setTimeout(() => {
        element.classList.remove('is-visible');
      }, 2200);
    },

    injectStyles() {
      if (document.querySelector('#dropzone-dynamic-styles')) return;

      const styles = document.createElement('style');
      styles.id = 'dropzone-dynamic-styles';

      styles.textContent = `
        .product-card__sizes {
          display: flex;
          gap: 7px;
          flex-wrap: wrap;
          margin-top: 12px;
        }

        .product-card__size {
          min-width: 34px;
          height: 34px;
          padding: 0 9px;
          border: 1px solid #dedede;
          background: transparent;
          color: #111;
          cursor: pointer;
          font: inherit;
          font-size: 11px;
          transition: .2s ease;
        }

        .product-card__size:hover,
        .product-card__size.is-selected {
          color: #fff;
          background: #111;
          border-color: #111;
        }

        .product-card__add {
          width: 100%;
          margin-top: 12px;
          padding: 13px 10px;
          border: 1px solid #111;
          background: #111;
          color: #fff;
          cursor: pointer;
          font: inherit;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: .2s ease;
        }

        .product-card__add:hover {
          background: #e52323;
          border-color: #e52323;
        }

        .product-card__add:disabled {
          opacity: .4;
          cursor: not-allowed;
        }

        .dz-notification {
          position: fixed;
          z-index: 10001;
          right: 24px;
          bottom: 24px;
          padding: 16px 22px;
          background: #111;
          color: #fff;
          font-size: 13px;
          opacity: 0;
          transform: translateY(12px);
          pointer-events: none;
          transition: .25s ease;
        }

        .dz-notification.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .dz-cart-overlay {
          position: fixed;
          inset: 0;
          z-index: 10010;
          background: rgba(0,0,0,.45);
          opacity: 0;
          visibility: hidden;
          transition: .3s ease;
        }

        .dz-cart-overlay.is-open {
          opacity: 1;
          visibility: visible;
        }

        .dz-cart {
          position: absolute;
          top: 0;
          right: 0;
          width: min(460px, 100%);
          height: 100%;
          padding: 30px;
          background: #fff;
          color: #111;
          display: flex;
          flex-direction: column;
          transform: translateX(100%);
          transition: .35s ease;
        }

        .dz-cart-overlay.is-open .dz-cart {
          transform: translateX(0);
        }

        .dz-cart__header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 22px;
          border-bottom: 1px solid #e8e8e8;
        }

        .dz-cart__title {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
          letter-spacing: -1px;
        }

        .dz-cart__close {
          border: 0;
          background: none;
          font-size: 28px;
          cursor: pointer;
          color: #111;
        }

        .dz-cart__items {
          flex: 1;
          overflow-y: auto;
          padding: 20px 0;
        }

        .dz-cart__empty {
          padding: 50px 0;
          text-align: center;
          color: #777;
          font-size: 14px;
        }

        .dz-cart__item {
          display: grid;
          grid-template-columns: 90px 1fr;
          gap: 16px;
          padding-bottom: 20px;
          margin-bottom: 20px;
          border-bottom: 1px solid #eee;
        }

        .dz-cart__image {
          width: 90px;
          height: 115px;
          object-fit: cover;
          background: #f3f3f3;
        }

        .dz-cart__name {
          margin: 0 0 8px;
          font-size: 12px;
          font-weight: 800;
        }

        .dz-cart__meta {
          margin-bottom: 10px;
          color: #777;
          font-size: 12px;
        }

        .dz-cart__price {
          font-size: 13px;
          font-weight: 700;
        }

        .dz-cart__controls {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 12px;
        }

        .dz-cart__quantity {
          display: flex;
          align-items: center;
          gap: 12px;
          border: 1px solid #ddd;
          padding: 5px 9px;
        }

        .dz-cart__quantity button,
        .dz-cart__remove {
          border: 0;
          background: none;
          cursor: pointer;
          color: #111;
        }

        .dz-cart__quantity button {
          font-size: 16px;
        }

        .dz-cart__remove {
          font-size: 11px;
          text-decoration: underline;
          color: #777;
        }

        .dz-cart__footer {
          padding-top: 20px;
          border-top: 1px solid #e8e8e8;
        }

        .dz-cart__total {
          display: flex;
          justify-content: space-between;
          margin-bottom: 20px;
          font-size: 15px;
          font-weight: 800;
        }

        .dz-cart__checkout {
          width: 100%;
          padding: 17px;
          border: 1px solid #111;
          background: #111;
          color: #fff;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
          cursor: pointer;
          transition: .2s ease;
        }

        .dz-cart__checkout:hover {
          background: #e52323;
          border-color: #e52323;
        }

        @media (max-width: 650px) {
          .dz-cart {
            padding: 22px 18px;
          }

          .dz-notification {
            right: 12px;
            bottom: 12px;
            left: 12px;
            text-align: center;
          }
        }
      `;

      document.head.appendChild(styles);
    }
  };

  const Cart = {
    getItems() {
      return State.cart;
    },

    getCount() {
      return State.cart.reduce((sum, item) => sum + item.quantity, 0);
    },

    getTotal() {
      return State.cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
    },

    save() {
      Storage.set('cart', State.cart);
      UI.updateCartCount();
    },

    add(product, size) {
      const existing = State.cart.find(
        item => item.id === product.id && item.size === size
      );

      if (existing) {
        existing.quantity++;
      } else {
        State.cart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          size,
          quantity: 1
        });
      }

      this.save();
      this.render();
      UI.notification('Товар добавлен в корзину');
    },

    changeQuantity(id, size, amount) {
      const item = State.cart.find(
        product => product.id === id && product.size === size
      );

      if (!item) return;

      item.quantity += amount;

      if (item.quantity <= 0) {
        this.remove(id, size);
        return;
      }

      this.save();
      this.render();
    },

    remove(id, size) {
      State.cart = State.cart.filter(
        item => !(item.id === id && item.size === size)
      );

      this.save();
      this.render();
    },

    createDrawer() {
      if (document.querySelector('.dz-cart-overlay')) return;

      const overlay = document.createElement('div');
      overlay.className = 'dz-cart-overlay';

      overlay.innerHTML = `
        <aside class="dz-cart">
          <div class="dz-cart__header">
            <h2 class="dz-cart__title">YOUR BAG</h2>
            <button class="dz-cart__close" aria-label="Закрыть">&times;</button>
          </div>

          <div class="dz-cart__items"></div>

          <div class="dz-cart__footer">
            <div class="dz-cart__total">
              <span>ИТОГО</span>
              <span class="dz-cart__total-value">0 ₽</span>
            </div>

            <button class="dz-cart__checkout">
              ОФОРМИТЬ ЗАКАЗ
            </button>
          </div>
        </aside>
      `;

      document.body.appendChild(overlay);

      overlay.addEventListener('click', event => {
        if (
          event.target === overlay ||
          event.target.closest('.dz-cart__close')
        ) {
          this.close();
          return;
        }

        const button = event.target.closest('[data-cart-action]');
        if (!button) return;

        const id = Number(button.dataset.id);
        const size = button.dataset.size;
        const action = button.dataset.cartAction;

        if (action === 'plus') this.changeQuantity(id, size, 1);
        if (action === 'minus') this.changeQuantity(id, size, -1);
        if (action === 'remove') this.remove(id, size);
      });

      overlay.querySelector('.dz-cart__checkout').addEventListener('click', () => {
        UI.notification('Оформление заказа подключим следующим этапом');
      });

      document.addEventListener('keydown', event => {
        if (event.key === 'Escape') this.close();
      });
    },

    open() {
      this.createDrawer();
      this.render();

      document.querySelector('.dz-cart-overlay').classList.add('is-open');
      document.body.style.overflow = 'hidden';
    },

    close() {
      document.querySelector('.dz-cart-overlay')?.classList.remove('is-open');
      document.body.style.overflow = '';
    },

    render() {
      const overlay = document.querySelector('.dz-cart-overlay');
      if (!overlay) return;

      const itemsContainer = overlay.querySelector('.dz-cart__items');
      const totalElement = overlay.querySelector('.dz-cart__total-value');

      if (!State.cart.length) {
        itemsContainer.innerHTML = `
          <div class="dz-cart__empty">
            Ваша корзина пока пуста.
          </div>
        `;
      } else {
        itemsContainer.innerHTML = State.cart.map(item => `
          <div class="dz-cart__item">
            <img class="dz-cart__image" src="${item.image}" alt="${item.name}">

            <div>
              <h3 class="dz-cart__name">${item.name}</h3>
              <div class="dz-cart__meta">Размер: ${item.size}</div>
              <div class="dz-cart__price">
                ${(item.price * item.quantity).toLocaleString('ru-RU')} ₽
              </div>

              <div class="dz-cart__controls">
                <div class="dz-cart__quantity">
                  <button data-cart-action="minus" data-id="${item.id}" data-size="${item.size}">−</button>
                  <span>${item.quantity}</span>
                  <button data-cart-action="plus" data-id="${item.id}" data-size="${item.size}">+</button>
                </div>

                <button
                  class="dz-cart__remove"
                  data-cart-action="remove"
                  data-id="${item.id}"
                  data-size="${item.size}"
                >
                  Удалить
                </button>
              </div>
            </div>
          </div>
        `).join('');
      }

      totalElement.textContent = this.getTotal().toLocaleString('ru-RU') + ' ₽';
    }
  };

  const Favorites = {
    has(id) {
      return State.favorites.includes(id);
    },

    toggle(id) {
      if (this.has(id)) {
        State.favorites = State.favorites.filter(item => item !== id);
      } else {
        State.favorites.push(id);
      }

      Storage.set('favorites', State.favorites);
      Catalog.render();
    }
  };

  const Products = {
    getAll() {
      return State.products;
    },

    getById(id) {
      return State.products.find(product => product.id === id);
    }
  };

  const Search = {
    setQuery(query) {
      State.searchQuery = query.toLowerCase().trim();
      Catalog.render();
    },

    reset() {
      State.searchQuery = '';
      Catalog.render();
    }
  };

  const Catalog = {
    render() {
      const container = document.querySelector('#products-grid');
      if (!container) return;

      const products = State.products.filter(product => {
        return (
          product.name.toLowerCase().includes(State.searchQuery) ||
          product.category.toLowerCase().includes(State.searchQuery)
        );
      });

      if (!products.length) {
        container.innerHTML = '<p>Ничего не найдено.</p>';
        return;
      }

      container.innerHTML = products.map(product => `
        <article class="product-card" data-product-id="${product.id}">
          <div class="product-card__image-wrap">
            <img
              class="product-card__image"
              src="${product.image}"
              alt="${product.name}"
              loading="lazy"
            >

            ${product.label
              ? `<span class="product-card__label">${product.label}</span>`
              : ''
            }

            <button
              class="product-card__favorite ${Favorites.has(product.id) ? 'is-active' : ''}"
              type="button"
              data-action="favorite"
              aria-label="Добавить в избранное"
            >
              ${Favorites.has(product.id) ? '♥' : '♡'}
            </button>
          </div>

          <div class="product-card__info">
            <span class="product-card__category">${product.category}</span>
            <h3 class="product-card__name">${product.name}</h3>

            <div class="product-card__bottom">
              <span class="product-card__price">
                ${product.price.toLocaleString('ru-RU')} ₽
              </span>
            </div>

            <div class="product-card__sizes">
              ${product.sizes.map(size => `
                <button
                  class="product-card__size"
                  type="button"
                  data-action="size"
                  data-size="${size}"
                >
                  ${size}
                </button>
              `).join('')}
            </div>

            <button
              class="product-card__add"
              type="button"
              data-action="add"
              disabled
            >
              Выберите размер
            </button>
          </div>
        </article>
      `).join('');
    },

    init() {
      this.render();

      const container = document.querySelector('#products-grid');
      if (!container) return;

      container.addEventListener('click', event => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const card = button.closest('[data-product-id]');
        if (!card) return;

        const id = Number(card.dataset.productId);
        const product = Products.getById(id);

        if (!product) return;

        if (button.dataset.action === 'favorite') {
          Favorites.toggle(id);
          return;
        }

        if (button.dataset.action === 'size') {
          card.querySelectorAll('.product-card__size').forEach(element => {
            element.classList.remove('is-selected');
          });

          button.classList.add('is-selected');

          const addButton = card.querySelector('.product-card__add');
          addButton.disabled = false;
          addButton.textContent = 'Добавить в корзину';
          return;
        }

        if (button.dataset.action === 'add') {
          const selected = card.querySelector('.product-card__size.is-selected');
          if (!selected) return;

          Cart.add(product, selected.dataset.size);
        }
      });
    }
  };

  const Header = {
    init() {
      const header = document.querySelector('.header');

      if (header) {
        window.addEventListener('scroll', () => {
          header.classList.toggle('is-scrolled', window.scrollY > 30);
        }, { passive: true });
      }

      const cartButton = document.querySelector(
        '.header__button[aria-label="Корзина"]'
      );

      if (cartButton) {
        cartButton.addEventListener('click', event => {
          event.preventDefault();
          Cart.open();
        });
      }
    }
  };

  DROPZONE.init = function () {
    UI.injectStyles();
    Catalog.init();
    UI.updateCartCount();
    Header.init();
    Cart.createDrawer();
  };

  DROPZONE.Storage = Storage;
  DROPZONE.State = State;
  DROPZONE.Cart = Cart;
  DROPZONE.Favorites = Favorites;
  DROPZONE.Products = Products;
  DROPZONE.Search = Search;
  DROPZONE.Catalog = Catalog;

  window.DROPZONE = DROPZONE;

  document.addEventListener('DOMContentLoaded', DROPZONE.init);

})();