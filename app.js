/* 생활템연구소 구매 링크 허브 — products.json을 읽어 카드를 그리고 즉시 검색/필터한다.
   개인정보 수집·쿠키·추적·외부 스크립트 없음. */
(function () {
  'use strict';

  var listEl = document.getElementById('product-list');
  var emptyEl = document.getElementById('empty');
  var errorEl = document.getElementById('load-error');
  var countEl = document.getElementById('count');
  var updatedEl = document.getElementById('updated');
  var searchEl = document.getElementById('q');
  var clearEl = document.getElementById('clear');
  var chipsEl = document.getElementById('chips');
  var resetEl = document.getElementById('reset');

  var products = [];
  var rendered = [];
  var activeCategory = '';

  function normalize(value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function safeHref(url) {
    if (typeof url !== 'string') return '';
    var trimmed = url.trim();
    return /^https:\/\//i.test(trimmed) ? trimmed : '';
  }

  function buildCard(product) {
    var card = make('article', 'card');
    card.id = 'item-' + product.id;

    var top = make('div', 'card-top');
    top.appendChild(make('span', 'num', '#' + product.id));
    if (product.category) top.appendChild(make('span', 'cat', product.category));
    if (product.addedAt) top.appendChild(make('span', 'added', '등록 ' + product.addedAt));
    card.appendChild(top);

    card.appendChild(make('h2', 'card-title', product.name || ''));

    if (product.option) {
      var opt = make('p', 'card-option');
      opt.appendChild(make('strong', null, '옵션'));
      opt.appendChild(document.createTextNode(' · ' + product.option));
      card.appendChild(opt);
    }

    if (product.summary) card.appendChild(make('p', 'card-summary', product.summary));

    if (Array.isArray(product.points) && product.points.length) {
      var ul = make('ul', 'points');
      product.points.forEach(function (point) {
        ul.appendChild(make('li', null, point));
      });
      card.appendChild(ul);
    }

    if (product.caution) {
      var caution = make('p', 'card-caution');
      caution.appendChild(make('strong', null, '사용 전 확인 · '));
      caution.appendChild(document.createTextNode(product.caution));
      card.appendChild(caution);
    }

    if (product.priceNote) card.appendChild(make('p', 'price-note', product.priceNote));

    var href = safeHref(product.url);
    if (href) {
      var merchant = product.merchant || '판매처';
      var label = product.buttonLabel || (merchant + '에서 가격 확인');

      var link = make('a', 'buy');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer nofollow sponsored';
      link.setAttribute('data-product-id', product.id);
      link.setAttribute('aria-label', (product.name || '상품') + ' — ' + label + ' (새 창)');
      link.appendChild(document.createTextNode(label));

      var svgNS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('class', 'buy-arrow');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      var path = document.createElementNS(svgNS, 'path');
      path.setAttribute('d', 'M7 17 17 7M9 7h8v8');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '2.4');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(path);
      link.appendChild(svg);

      card.appendChild(link);
      card.appendChild(make('p', 'link-hint', '새 창에서 ' + merchant + ' 상품 페이지가 열립니다.'));
    }

    return card;
  }

  function queryTokens() {
    var value = normalize(searchEl.value);
    return value ? value.split(' ').filter(Boolean) : [];
  }

  function matches(product, tokens) {
    if (activeCategory && product.category !== activeCategory) return false;
    if (!tokens.length) return true;

    var haystack = normalize([
      '#' + product.id,
      product.id,
      product.name,
      product.option,
      product.category,
      product.summary,
      (product.points || []).join(' '),
      (product.tags || []).join(' ')
    ].join(' '));

    return tokens.every(function (token) {
      var word = token.charAt(0) === '#' ? token.slice(1) : token;
      return word === '' || haystack.indexOf(word) !== -1;
    });
  }

  function applyFilter() {
    if (!products.length) return;

    var tokens = queryTokens();
    var visible = 0;

    rendered.forEach(function (entry) {
      var show = matches(entry.product, tokens);
      entry.node.hidden = !show;
      if (show) visible += 1;
    });

    var typed = searchEl.value.trim();
    if (tokens.length) {
      countEl.textContent = "'" + typed + "' 검색 결과 " + visible + '개';
    } else if (activeCategory) {
      countEl.textContent = activeCategory + ' · ' + visible + '개';
    } else {
      countEl.textContent = '전체 ' + visible + '개';
    }

    emptyEl.hidden = visible !== 0;
    clearEl.hidden = searchEl.value.length === 0;
  }

  function addChip(label, value) {
    var btn = make('button', 'chip', label);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', value === activeCategory ? 'true' : 'false');
    btn.addEventListener('click', function () {
      activeCategory = value;
      Array.prototype.forEach.call(chipsEl.children, function (chip) {
        chip.setAttribute('aria-pressed', chip === btn ? 'true' : 'false');
      });
      applyFilter();
    });
    chipsEl.appendChild(btn);
  }

  function buildChips() {
    var cats = [];
    products.forEach(function (p) {
      if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category);
    });

    chipsEl.textContent = '';
    if (cats.length < 2) {
      chipsEl.hidden = true;
      return;
    }

    activeCategory = '';
    addChip('전체', '');
    cats.forEach(function (cat) { addChip(cat, cat); });
    chipsEl.hidden = false;
  }

  function resetFilters() {
    searchEl.value = '';
    activeCategory = '';
    Array.prototype.forEach.call(chipsEl.children, function (chip, index) {
      chip.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
    });
    applyFilter();
  }

  function readInitialQuery() {
    var query = '';
    try {
      var params = new URLSearchParams(window.location.search);
      query = params.get('q') || '';
    } catch (e) { /* 구형 브라우저 */ }
    if (!query && /^#\d{1,4}$/.test(window.location.hash)) {
      query = window.location.hash;
    }
    if (query) searchEl.value = query;
  }

  function init(data) {
    var items = Array.isArray(data) ? data : (data && data.products);
    if (!Array.isArray(items)) throw new Error('products.json: products 배열이 없습니다.');

    products = items
      .filter(function (p) {
        return p && typeof p.id === 'string' && /^\d{3,}$/.test(p.id);
      })
      .sort(function (a, b) {
        return Number(b.id) - Number(a.id);
      });

    if (!products.length) throw new Error('products.json: 표시할 상품이 없습니다.');

    if (data && data.updatedAt) updatedEl.textContent = '업데이트 ' + data.updatedAt;

    products.forEach(function (product) {
      var node = buildCard(product);
      listEl.appendChild(node);
      rendered.push({ node: node, product: product });
    });

    buildChips();
    readInitialQuery();
    applyFilter();
  }

  searchEl.addEventListener('input', applyFilter);

  clearEl.addEventListener('click', function () {
    searchEl.value = '';
    searchEl.focus();
    applyFilter();
  });

  resetEl.addEventListener('click', function () {
    resetFilters();
    searchEl.focus();
  });

  fetch('products.json', { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(init)
    .catch(function (error) {
      countEl.textContent = '';
      errorEl.hidden = false;
      if (window.console && console.error) {
        console.error('products.json load failed:', error);
      }
    });
})();
