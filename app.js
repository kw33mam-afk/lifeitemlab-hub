/* 생활템연구소 구매 링크 허브 — 모바일 3열 갤러리 시안
   products.json 을 읽어 실제 등록 상품만 3열 갤러리로 그리고 즉시 검색·필터한다.
   개인정보 수집·쿠키·추적·외부 스크립트 없음. */
(function () {
  'use strict';

  var panelsEl = document.getElementById('panels');
  var emptyEl = document.getElementById('empty');
  var errorEl = document.getElementById('load-error');
  var liveEl = document.getElementById('live-count');
  var updatedEl = document.getElementById('updated');
  var searchEl = document.getElementById('q');
  var clearEl = document.getElementById('clear');
  var chipsEl = document.getElementById('chips');
  var resetEl = document.getElementById('reset');

  var products = [];
  var activeCategory = '';
  var SVG_NS = 'http://www.w3.org/2000/svg';

  /* 실제 제품 사진 권리가 확인되기 전까지 쓰는 자리표시 도식 (실제 제품 사진 아님) */
  var PLACEHOLDER_LINT =
    '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="ph-body" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#A9BCC4"></stop>' +
          '<stop offset="1" stop-color="#7C95A0"></stop>' +
        '</linearGradient>' +
      '</defs>' +
      '<g transform="translate(12 5) scale(0.8)">' +
      '<ellipse cx="60" cy="101" rx="23" ry="4.2" fill="#0F172A" opacity=".08"></ellipse>' +
      '<rect x="43" y="46" width="34" height="53" rx="12" fill="url(#ph-body)"></rect>' +
      '<rect x="50" y="56" width="20" height="6.5" rx="3.25" fill="#FFFFFF" opacity=".55"></rect>' +
      '<circle cx="60" cy="78" r="5" fill="#E8EEF0" opacity=".92"></circle>' +
      '<circle cx="60" cy="44" r="22" fill="#DCE5E8"></circle>' +
      '<circle cx="60" cy="44" r="16.5" fill="#F8FAF8" stroke="#C3D0D5" stroke-width="1.4"></circle>' +
      '<g fill="#9FB2BA">' +
        '<circle cx="52.5" cy="39.5" r="1.6"></circle><circle cx="60" cy="37.5" r="1.6"></circle><circle cx="67.5" cy="39.5" r="1.6"></circle>' +
        '<circle cx="54.5" cy="47" r="1.6"></circle><circle cx="64.5" cy="47" r="1.6"></circle><circle cx="60" cy="51" r="1.6"></circle>' +
      '</g>' +
      '<g fill="#FF5A36" opacity=".62">' +
        '<circle cx="27" cy="68" r="2.2"></circle><circle cx="31.5" cy="75" r="1.4"></circle>' +
        '<circle cx="92" cy="60" r="2"></circle><circle cx="88.5" cy="68" r="1.3"></circle>' +
      '</g>' +
      '</g>' +
    '</svg>';

  var PLACEHOLDER_GENERIC =
    '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
      '<rect x="38" y="42" width="44" height="38" rx="7" fill="none" stroke="#8A9AA6" stroke-width="2.2" opacity=".75"></rect>' +
      '<circle cx="50" cy="54" r="3.4" fill="#A9B7C0" opacity=".9"></circle>' +
      '<path d="M41 73 54 61l8 7 7-6 10 11" fill="none" stroke="#8A9AA6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".75"></path>' +
      '</svg>';

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function normalize(value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function safeHref(url) {
    if (typeof url !== 'string') return '';
    var trimmed = url.trim();
    return /^https:\/\//i.test(trimmed) ? trimmed : '';
  }

  function safeImage(url) {
    if (typeof url !== 'string') return '';
    var trimmed = url.trim();
    if (/^https:\/\/[^\s"'<>]+$/i.test(trimmed)) return trimmed;
    if (/^(assets\/|\.\/)[^\s"'<>]+\.(png|jpe?g|webp|avif|gif)$/i.test(trimmed)) return trimmed;
    return '';
  }

  /* 카드에는 짧은 상품명만: 이름 끝의 모델 코드(예: GCA2100/20)는 상세 정보에만 둔다. */
  function displayName(product) {
    if (product.shortName) return String(product.shortName);
    var name = String(product.name || '');
    var shortName = name.replace(/\s+[A-Za-z]{1,}[A-Za-z0-9]*[\/-][0-9A-Za-z\/-]+\s*$/, '').trim();
    return shortName || name;
  }

  function merchantLine(product) {
    var parts = [];
    if (product.merchant) parts.push(product.merchant);
    if (product.option) parts.push(product.option);
    return parts.join(' · ');
  }

  /* 판매처별 안내 분기: 쿠팡 앱 전용 ‘선택한 상품’ 안내는 쿠팡 상품에만 쓴다. */
  function merchantKind(product) {
    var merchant = String(product.merchant || '');
    if (merchant.indexOf('쿠팡') !== -1) return 'coupang';
    if (merchant.indexOf('네이버') !== -1) return 'naver';
    return '';
  }

  function panelHint(items) {
    var kinds = items.map(merchantKind);
    var allCoupang = kinds.length > 0 && kinds.every(function (kind) { return kind === 'coupang'; });
    if (allCoupang) {
      return '카드를 누르면 쿠팡 링크가 새 창에서 열립니다 · 앱이 열리면 ‘선택한 상품’을 한 번 더 눌러주세요.';
    }
    var allNaver = kinds.length > 0 && kinds.every(function (kind) { return kind === 'naver'; });
    if (allNaver) {
      return '카드를 누르면 네이버 링크가 새 창에서 열립니다 · 가격과 배송 조건은 판매처에서 확인하세요.';
    }
    return '카드를 누르면 제휴 링크가 새 창에서 열립니다 · 가격과 배송 조건은 판매처에서 확인하세요.';
  }

  function buildThumb(product) {
    var thumb = make('span', 'thumb');
    var image = safeImage(product.image);
    if (image) {
      var img = document.createElement('img');
      img.src = image;
      img.alt = product.imageAlt || (product.name + ' 제품 사진');
      img.loading = 'lazy';
      img.decoding = 'async';
      thumb.appendChild(img);
    } else {
      thumb.innerHTML = product.id === '001' ? PLACEHOLDER_LINT : PLACEHOLDER_GENERIC;
      var note = make('span', 'thumb-note', '사진 준비 중');
      thumb.appendChild(note);
    }
    return thumb;
  }

  function buildCard(product) {
    var href = safeHref(product.url);
    var card = document.createElement(href ? 'a' : 'div');
    card.className = 'tile';
    card.setAttribute('data-product-id', product.id);
    if (href) {
      card.href = href;
      card.target = '_blank';
      card.rel = 'noopener noreferrer nofollow sponsored';
      var label = product.buttonLabel || ((product.merchant || '판매처') + '에서 가격 확인');
      card.setAttribute('aria-label', '#' + product.id + ' ' + (product.name || '상품') + ' — ' + label + ' (새 창)');
    }

    card.appendChild(buildThumb(product));
    card.appendChild(make('span', 'tile-num', '#' + product.id));
    card.appendChild(make('strong', 'tile-title', displayName(product)));
    card.appendChild(make('span', 'tile-merchant', merchantLine(product)));
    return card;
  }

  function buildArrowIcon() {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M7 17 17 7M9 7h8v8');
    svg.appendChild(path);
    return svg;
  }

  function buildInfoItem(product) {
    var item = make('article', 'info-item');

    var option = product.option ? ' · ' + product.option : '';
    item.appendChild(make('p', 'info-name', '#' + product.id + ' ' + (product.name || '') + option));

    var meta = [];
    if (product.category) meta.push(product.category);
    if (product.addedAt) meta.push('등록 ' + product.addedAt);
    if (product.merchant) meta.push(product.merchant);
    item.appendChild(make('p', 'info-meta', meta.join(' · ')));

    if (product.summary) item.appendChild(make('p', 'info-summary', product.summary));

    if (Array.isArray(product.points) && product.points.length) {
      var ul = make('ul', 'info-points');
      product.points.forEach(function (point) { ul.appendChild(make('li', null, point)); });
      item.appendChild(ul);
    }

    if (product.caution) {
      var caution = make('p', 'info-caution');
      caution.appendChild(make('strong', null, '사용 전 확인 · '));
      caution.appendChild(document.createTextNode(product.caution));
      item.appendChild(caution);
    }

    if (product.priceNote) item.appendChild(make('p', 'info-price', product.priceNote));

    var href = safeHref(product.url);
    if (href) {
      var merchant = product.merchant || '판매처';
      var label = product.buttonLabel || (merchant + '에서 가격 확인');
      var buy = make('a', 'info-buy');
      buy.href = href;
      buy.target = '_blank';
      buy.rel = 'noopener noreferrer nofollow sponsored';
      buy.setAttribute('data-product-id', product.id);
      buy.setAttribute('aria-label', (product.name || '상품') + ' — ' + label + ' (새 창)');
      buy.appendChild(document.createTextNode(label));
      buy.appendChild(buildArrowIcon());
      item.appendChild(buy);
    }

    return item;
  }

  function buildInfo(items) {
    var details = make('details', 'info');
    var summary = document.createElement('summary');
    summary.appendChild(make('span', 'info-label', '상품 정보 · 주의사항'));
    summary.appendChild(make('span', 'info-count', String(items.length)));
    details.appendChild(summary);

    var body = make('div', 'info-body');
    var hasCoupang = false;
    items.forEach(function (product) {
      body.appendChild(buildInfoItem(product));
      if (product.merchant && String(product.merchant).indexOf('쿠팡') !== -1) hasCoupang = true;
    });
    if (hasCoupang) {
      body.appendChild(make('p', 'info-app-hint', '쿠팡 앱이 열리면 맨 위 ‘선택한 상품’을 한 번 더 누르면 상품 상세로 이동합니다.'));
    }
    details.appendChild(body);
    return details;
  }

  function buildPanel(options) {
    var panel = make('section', 'panel');
    panel.setAttribute('data-panel', options.mode);

    var head = make('div', 'panel-head');
    var title = make('h2', 'panel-title');
    if (options.badge) title.appendChild(make('span', 'new-tag', options.badge));
    title.appendChild(document.createTextNode(options.title));
    head.appendChild(title);
    head.appendChild(make('span', 'panel-count', options.items.length + '개'));
    panel.appendChild(head);

    var grid = make('div', 'grid');
    options.items.forEach(function (product) { grid.appendChild(buildCard(product)); });
    panel.appendChild(grid);

    panel.appendChild(make('p', 'panel-hint', panelHint(options.items)));
    panel.appendChild(buildInfo(options.items));
    return panel;
  }

  function queryTokens() {
    var value = normalize(searchEl.value);
    return value ? value.split(' ').filter(Boolean) : [];
  }

  function matchesQuery(product, tokens) {
    if (!tokens.length) return true;

    var haystack = normalize([
      '#' + product.id,
      product.id,
      product.name,
      product.shortName,
      product.option,
      product.category,
      product.summary,
      (product.points || []).join(' '),
      (product.tags || []).join(' '),
      product.merchant
    ].join(' '));

    return tokens.every(function (token) {
      var word = token.charAt(0) === '#' ? token.slice(1) : token;
      return word === '' || haystack.indexOf(word) !== -1;
    });
  }

  function categoryList() {
    var cats = [];
    products.forEach(function (product) {
      if (product.category && cats.indexOf(product.category) === -1) cats.push(product.category);
    });
    return cats;
  }

  function latestProducts() {
    return products.slice().sort(function (a, b) {
      var ad = String(a.addedAt || '');
      var bd = String(b.addedAt || '');
      if (ad !== bd) return ad < bd ? 1 : -1;
      return Number(b.id) - Number(a.id);
    });
  }

  function announce(text) {
    if (liveEl) liveEl.textContent = text;
  }

  function render() {
    var tokens = queryTokens();
    var typed = searchEl.value.trim();
    clearEl.hidden = searchEl.value.length === 0;

    panelsEl.textContent = '';
    if (!products.length) return;

    var inCategory = function (product) {
      return !activeCategory || product.category === activeCategory;
    };

    if (tokens.length) {
      var searched = products.filter(function (product) {
        return inCategory(product) && matchesQuery(product, tokens);
      });
      emptyEl.hidden = searched.length !== 0;
      if (searched.length) {
        panelsEl.appendChild(buildPanel({ mode: 'search', title: '검색 결과', items: searched }));
      }
      announce("'" + typed + "' 검색 결과 " + searched.length + '개');
      return;
    }

    if (activeCategory) {
      var catItems = products.filter(inCategory);
      emptyEl.hidden = catItems.length !== 0;
      if (catItems.length) {
        panelsEl.appendChild(buildPanel({ mode: 'category', title: activeCategory, items: catItems }));
      }
      announce(activeCategory + ' ' + catItems.length + '개');
      return;
    }

    emptyEl.hidden = true;

    var latest = latestProducts().slice(0, 3);
    panelsEl.appendChild(buildPanel({ mode: 'new', badge: 'NEW', title: '최근 소개한 상품', items: latest }));

    var latestIds = latest.map(function (product) { return product.id; });
    categoryList().forEach(function (cat) {
      var items = products.filter(function (product) { return product.category === cat; });
      var allInNew = items.every(function (product) { return latestIds.indexOf(product.id) !== -1; });
      if (!allInNew) {
        panelsEl.appendChild(buildPanel({ mode: 'category', title: cat, items: items }));
      }
    });

    announce('전체 ' + products.length + '개');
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
      render();
    });
    chipsEl.appendChild(btn);
  }

  function buildChips() {
    chipsEl.textContent = '';
    var cats = categoryList();
    if (!cats.length) return;
    addChip('전체', '');
    cats.forEach(function (cat) { addChip(cat, cat); });
  }

  function resetFilters() {
    searchEl.value = '';
    activeCategory = '';
    Array.prototype.forEach.call(chipsEl.children, function (chip, index) {
      chip.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
    });
    render();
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
      .filter(function (product) {
        return product && typeof product.id === 'string' && /^\d{3,}$/.test(product.id);
      })
      .sort(function (a, b) {
        return Number(b.id) - Number(a.id);
      });

    if (!products.length) throw new Error('products.json: 표시할 상품이 없습니다.');

    if (data && data.updatedAt) updatedEl.textContent = '업데이트 ' + data.updatedAt;

    buildChips();
    readInitialQuery();
    render();
  }

  searchEl.addEventListener('input', render);

  searchEl.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && searchEl.value) {
      searchEl.value = '';
      render();
    }
  });

  clearEl.addEventListener('click', function () {
    searchEl.value = '';
    searchEl.focus();
    render();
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
      announce('');
      errorEl.hidden = false;
      if (window.console && console.error) {
        console.error('products.json load failed:', error);
      }
    });
})();
