(() => {
  const catalog = window.ubbCatalog || { products: [], updatedAt: '2026-10-26' };
  const products = catalog.products || [];
  const params = new URLSearchParams(location.search);
  const requestedId = Number(params.get('id'));
  const preferred = products.find(product => Number(product.id) === 1631);
  const product = products.find(item => Number(item.id) === requestedId) || preferred || products[0];
  const featuredId = 1631;
  const featuredImages = [
    'https://shop.ubbrugby.com/6946-medium_default/maillot-match-domicile-20262027-ubb-kappa.jpg',
    'https://shop.ubbrugby.com/6945-medium_default/maillot-match-domicile-20262027-ubb-kappa.jpg',
    'https://shop.ubbrugby.com/6944-medium_default/maillot-match-domicile-20262027-ubb-kappa.jpg'
  ];
  const formatEuro = value => Number(value || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const formatDate = value => String(value || catalog.updatedAt || '2026-10-26').split('-').reverse().join('/');
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
  const officialURL = value => {
    try { const url = new URL(value); return url.protocol === 'https:' && url.hostname === 'shop.ubbrugby.com' ? url.href : 'https://shop.ubbrugby.com/fr/2-accueil'; }
    catch { return 'https://shop.ubbrugby.com/fr/2-accueil'; }
  };
  const localProductURL = item => `product.html?id=${encodeURIComponent(item.id)}`;
  const $ = id => document.getElementById(id);
  const message = (text, isError = false) => {
    $('formMessage').textContent = text;
    $('formMessage').style.color = isError ? 'var(--wine)' : 'var(--green)';
  };

  if (!product) {
    $('productTitle').textContent = 'Produit indisponible';
    $('productIntro').textContent = 'Aucun produit ne figure dans les données du catalogue local.';
    $('currentPrice').textContent = '—';
    $('stockMessage').textContent = 'Consultez la boutique officielle pour parcourir la collection et vérifier la disponibilité.';
    $('officialInline').href = 'https://shop.ubbrugby.com/fr/2-accueil';
    $('buyNow').disabled = true;
    $('addToCart').disabled = true;
    return;
  }

  const isFeatured = Number(product.id) === featuredId;
  const productOfficial = officialURL(product.url);
  const imageURL = officialURL(product.image);
  const isWearable = product.group === 'Textile' || product.group === 'Maillots';
  const realSizes = isFeatured ? ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'] : null;
  const demoSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
  const sizes = isWearable ? (realSizes || demoSizes) : [];
  let selectedSize = '';
  let activeImage = imageURL;
  let toastTimer;
  const cart = [];

  document.title = `${product.name} — UBB Store`;
  $('productTitle').textContent = product.name;
  $('crumbProduct').textContent = product.name;
  $('productCategory').textContent = product.cat || product.group || 'Collection officielle UBB';
  $('currentPrice').textContent = formatEuro(product.price);
  $('priceCaption').textContent = `Prix relevé le ${formatDate(product.checkedAt)} · à confirmer sur la fiche officielle.`;
  $('officialInline').href = productOfficial;
  $('officialCheckout').href = productOfficial;
  $('stockHeading').textContent = 'Stock en direct non communiqué';
  $('stockMessage').textContent = 'Aucune quantité ou disponibilité par taille n’est affichée sans donnée de stock vérifiée.';

  if (product.old && Number(product.old) > Number(product.price)) {
    $('oldPrice').textContent = formatEuro(product.old);
    $('oldPrice').hidden = false;
    $('discount').textContent = `−${Math.round((1 - product.price / product.old) * 100)} %`;
    $('discount').hidden = false;
  }

  if (isFeatured) {
    $('productIntro').textContent = 'Le maillot Match Domicile officiel 2026/2027, conçu par Kappa pour accompagner les joueurs sur le terrain. Une pièce de la saison anniversaire de l’Union Bordeaux Bègles.';
    $('description').innerHTML = '<p>Cette tenue domicile met à l’honneur le lion du Stade Bordelais, emblème historique transmis à l’Union Bordeaux Bègles. Le motif bordeaux et blanc relie l’héritage du club à son identité actuelle.</p><p>Les finitions rappellent aussi les couleurs historiques du Stade Bordelais : des bandes noires et jaunes au bas des manches et à l’intérieur du col. Une étiquette collector en silicone souligne la saison des 20 ans.</p>';
    $('officialDetail').textContent = 'Le maillot est présenté par les internationaux de l’UBB Louis Bielle-Biarrey, Tom Willis et Temo Matiu sur la fiche de la boutique officielle.';
    $('officialDetail').hidden = false;
    $('characteristics').innerHTML = '<tr><th>Modèle</th><td>Maillot de match domicile 2026/2027</td></tr><tr><th>Équipementier</th><td>Kappa</td></tr><tr><th>Couleurs</th><td>Bordeaux et blanc</td></tr><tr><th>Logos & détails</th><td>Lion du Stade Bordelais, finitions noires et jaunes, étiquette collector UBB</td></tr><tr><th>Composition</th><td>Non indiquée dans la fiche consultée</td></tr><tr><th>Fabrication</th><td>Pays non indiqué</td></tr>';
    $('galleryCaption').textContent = 'Trois visuels issus de la fiche du maillot sur la boutique officielle UBB.';
    $('recommendCaption').textContent = 'Les pièces domicile qui complètent la tenue des supporters.';
  } else {
    $('productIntro').textContent = 'Une pièce de la collection officielle de l’Union Bordeaux Bègles. Consultez la fiche du club pour obtenir la description complète, les options et les conseils d’entretien.';
    $('description').innerHTML = '<p>Le relevé local fournit le nom, le prix catalogue et le visuel de cet article. La composition, les finitions détaillées et les conseils d’entretien ne sont pas inclus dans les données disponibles.</p><p>La fiche officielle du produit contient les informations commerciales les plus récentes.</p>';
    $('characteristics').innerHTML = `<tr><th>Famille</th><td>${escapeHTML(product.cat || product.group || 'UBB')}</td></tr><tr><th>Prix catalogue</th><td>${formatEuro(product.price)}${product.old ? ` · ancien prix relevé : ${formatEuro(product.old)}` : ''}</td></tr><tr><th>Composition</th><td>Non communiquée dans les données locales</td></tr><tr><th>Logos & finitions</th><td>À vérifier sur la fiche officielle</td></tr><tr><th>Fabrication</th><td>Pays d’origine non indiqué</td></tr>`;
    $('galleryCaption').textContent = `Visuel disponible dans le catalogue UBB relevé le ${formatDate(product.checkedAt)}.`;
  }

  if (sizes.length) {
    $('sizeSection').hidden = false;
    $('sizeList').innerHTML = sizes.map(size => `<button class="size-button" type="button" data-size="${escapeHTML(size)}" aria-pressed="false">${escapeHTML(size)}</button>`).join('');
    $('sizeHelper').textContent = realSizes
      ? 'Tailles proposées sur la fiche officielle consultée. Leur disponibilité actuelle est à vérifier sur le site.'
      : 'Sélecteur de démonstration : ces tailles ne sont pas confirmées pour cet article. Vérifiez les variantes réelles sur le site officiel.';
    $('sizeList').addEventListener('click', event => {
      const button = event.target.closest('[data-size]');
      if (!button) return;
      selectedSize = button.dataset.size;
      $('sizeList').querySelectorAll('[data-size]').forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      message(`Taille ${selectedSize} sélectionnée pour cet aperçu.`);
    });
  } else {
    $('sizeGuideButton').hidden = true;
  }

  const images = isFeatured ? featuredImages : [imageURL];
  const setImage = (src, index) => {
    activeImage = src;
    $('mainImage').src = src;
    $('mainImage').alt = `${product.name} — visuel officiel ${index + 1}`;
    $('galleryCount').textContent = images.length > 1 ? `Visuel ${index + 1} / ${images.length}` : 'Visuel officiel';
    $('thumbnails').querySelectorAll('button').forEach((button, buttonIndex) => button.setAttribute('aria-current', String(buttonIndex === index)));
  };
  $('mainImage').src = imageURL;
  $('mainImage').alt = `${product.name} — photographie du catalogue UBB`;
  $('thumbnails').innerHTML = images.map((src, index) => `<button class="thumbnail" type="button" data-image-index="${index}" aria-label="Afficher le visuel ${index + 1}" aria-current="${index === 0}"><img src="${src}" alt="" loading="lazy"></button>`).join('');
  $('thumbnails').addEventListener('click', event => {
    const button = event.target.closest('[data-image-index]');
    if (button) setImage(images[Number(button.dataset.imageIndex)], Number(button.dataset.imageIndex));
  });
  $('zoomButton').addEventListener('click', () => {
    $('zoomImage').src = activeImage;
    $('zoomImage').alt = `${product.name} — photographie agrandie`;
    $('zoomTitle').textContent = product.name;
    $('zoomDialog').showModal();
  });

  const relatedByIds = isFeatured ? [1640, 1644, 1768, 1405] : [];
  const related = relatedByIds.map(id => products.find(item => Number(item.id) === id)).filter(item => item && Number(item.id) !== Number(product.id));
  const categoryMatches = products.filter(item => Number(item.id) !== Number(product.id) && item.group !== product.group);
  const recommendations = [...related, ...categoryMatches].filter((item, index, list) => list.findIndex(other => Number(other.id) === Number(item.id)) === index).slice(0, 4);
  const renderCards = (items, root, compact = false) => {
    $(root).innerHTML = items.length ? items.map(item => `<a class="recommend-card" href="${localProductURL(item)}"><div class="recommend-photo"><img src="${officialURL(item.image)}" alt="${escapeHTML(item.name)}" loading="lazy">${item.old ? '<span class="recommend-flag">Prix réduit*</span>' : ''}</div><div class="recommend-text"><div class="recommend-cat">${escapeHTML(item.cat || item.group || 'UBB')}</div><div class="recommend-name">${escapeHTML(item.name)}</div><div class="recommend-price">${item.old ? `<del>${formatEuro(item.old)}</del>` : ''}${formatEuro(item.price)}</div></div></a>`).join('') : '<div class="empty-products">Découvrez toute la collection UBB et ses accessoires sur la boutique officielle.</div>';
    if (compact) $(root).classList.toggle('compact', true);
  };
  renderCards(recommendations, 'recommendGrid');

  const recentKey = 'ubb-store-recent-products-v1';
  let recentIds = [];
  try { recentIds = JSON.parse(localStorage.getItem(recentKey) || '[]').map(Number).filter(id => id !== Number(product.id)); } catch { recentIds = []; }
  const recentlyViewed = recentIds.map(id => products.find(item => Number(item.id) === id)).filter(Boolean).slice(0, 4);
  renderCards(recentlyViewed, 'recentGrid', true);
  if (recentlyViewed.length) $('recentSection').classList.add('visible');
  try { localStorage.setItem(recentKey, JSON.stringify([Number(product.id), ...recentIds].slice(0, 8))); } catch { /* Local history is optional. */ }

  function showToast(text) {
    $('toast').textContent = text;
    $('toast').classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => $('toast').classList.remove('show'), 2200);
  }
  function updateCart() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cart.reduce((total, item) => total + Number(item.product.price) * item.quantity, 0);
    $('subtotal').textContent = formatEuro(subtotal);
    $('cartLines').innerHTML = cart.length ? cart.map((item, index) => `<div class="cart-line"><img src="${officialURL(item.product.image)}" alt=""><div><b>${escapeHTML(item.product.name)}</b><small>${item.size ? `Taille ${escapeHTML(item.size)} · ` : ''}${item.quantity} × ${formatEuro(item.product.price)}</small><button class="remove" type="button" data-remove="${index}">Retirer</button></div><span class="cart-line-total">${formatEuro(item.product.price * item.quantity)}</span></div>`).join('') : '<div class="cart-empty">Votre panier est vide. Choisissez une taille et ajoutez un article pour le voir ici.</div>';
  }
  function openCart() { $('cartPanel').classList.add('open'); $('cartPanel').setAttribute('aria-hidden', 'false'); $('shade').classList.add('open'); $('closeCart').focus(); }
  function closeCart() { $('cartPanel').classList.remove('open'); $('cartPanel').setAttribute('aria-hidden', 'true'); $('shade').classList.remove('open'); }
  $('quantity').addEventListener('change', () => { const quantity = Math.min(99, Math.max(1, Number($('quantity').value) || 1)); $('quantity').value = quantity; });
  $('qtyMinus').addEventListener('click', () => { $('quantity').value = Math.max(1, Number($('quantity').value) - 1); });
  $('qtyPlus').addEventListener('click', () => { $('quantity').value = Math.min(99, Number($('quantity').value) + 1); });
  $('addToCart').addEventListener('click', () => {
    if (sizes.length && !selectedSize) { message('Choisissez une taille avant d’ajouter cet article.', true); $('sizeList').querySelector('button')?.focus(); return; }
    const quantity = Math.min(99, Math.max(1, Number($('quantity').value) || 1));
    const existing = cart.find(item => Number(item.product.id) === Number(product.id) && item.size === selectedSize);
    if (existing) existing.quantity = Math.min(99, existing.quantity + quantity);
    else cart.push({ product, size: selectedSize, quantity });
    updateCart();
    message('Article ajouté à votre sélection de démonstration.');
    showToast('Ajouté au panier de démonstration');
    openCart();
  });
  $('cartLines').addEventListener('click', event => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    cart.splice(Number(button.dataset.remove), 1);
    updateCart();
  });
  $('buyNow').addEventListener('click', () => {
    if (sizes.length && !selectedSize) { message('Choisissez une taille avant de poursuivre vers la boutique officielle.', true); $('sizeList').querySelector('button')?.focus(); return; }
    location.href = productOfficial;
  });
  $('closeCart').addEventListener('click', closeCart);
  $('shade').addEventListener('click', closeCart);
  $('sizeGuideButton').addEventListener('click', () => $('guideDialog').showModal());
  document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); }));
})();
