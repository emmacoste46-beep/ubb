// Convertit les lignes du catalogue officiel au format utilisé par la boutique locale.
(() => {
  const origin = 'https://shop.ubbrugby.com';
  const categories = window.ubbCatalogCategories || [];
  const featuredProductIds = (window.ubbFeaturedProductIds || []).map(Number);
  const featuredOrder = new Map(featuredProductIds.map((id, index) => [id, index]));
  const updatedProductIds = new Set((window.ubbUpdatedProductIds || []).map(Number));
  const byId = new Map(categories.map(category => [Number(category.id), category]));
  const apparelCategoryIds = new Set([11, 12, 13, 14, 22, 23, 24, 27, 28, 40, 41, 42, 43, 44, 45, 46, 47]);
  const accessoryWords = /\b(accessoire|affiche|balle|ballon|badge|bonnet|casquette|ch[eè]che|cuisine|drapeau|[eé]charpe|[eé]ventail|fanion|gourde|lunettes|peluche|porte.?cl[eé]|sac|tatouage|porte.?cl[eé]|cravate|chaussette|gant|parapluie|poche boutique|maquillage|lutin|doudou|coffret vin)\b/i;
  const apparelWords = /\b(maillot|t.?shirt|polo|sweat|veste|chemise|pantalon|short|manteau|doudoune|jogging|robe|combinaison|peignoir|surv[eê]tement|pull|hoodie)\b/i;
  function imageUrl(path) { return /^https:\/\//.test(path) ? path : origin + path; }
  function productLabel(ids) {
    const choices = ids.map(Number).map(id => byId.get(id)).filter(Boolean);
    choices.sort((a, b) => {
      const rank = category => {
        if ([11, 12, 13].includes(Number(category.parentId))) return 0;
        if (Number(category.parentId) === 6) return 1;
        if (category.parentId != null) return 2;
        return 3;
      };
      return rank(a) - rank(b) || Number(a.id) - Number(b.id);
    });
    const chosen = choices[0];
    if (!chosen) return 'UBB';
    const parent = chosen.parentId == null ? null : byId.get(Number(chosen.parentId));
    return parent ? `${parent.name} · ${chosen.name}` : chosen.name;
  }
  function productGroup(row) {
    const ids = new Set((row[6] || []).map(Number));
    if (ids.has(52) || ids.has(53) || ids.has(126) || /\bmaillot\b/i.test(row[1])) return 'Maillots';
    if (accessoryWords.test(row[1]) && !apparelWords.test(row[1])) return 'Accessoires';
    if ([...ids].some(id => apparelCategoryIds.has(id)) || apparelWords.test(row[1])) return 'Textile';
    return 'Accessoires';
  }
  const products = (window.ubbCatalogRows || []).map(row => {
    const [id, name, price, old, image, url, productCategories] = row;
    return {
      id, name, price, old: old == null ? null : old,
      image: imageUrl(image), url: imageUrl(url),
      cat: productLabel(productCategories || []),
      group: productGroup(row),
      badge: updatedProductIds.has(Number(id))
        ? ((productCategories || []).map(Number).includes(95) ? 'NOËL'
          : (productCategories || []).map(Number).includes(135) ? 'COLLECTION 20 ANS'
          : (productCategories || []).map(Number).includes(72) ? 'NEW ERA'
          : (productCategories || []).map(Number).includes(74) ? 'BOMBERS ORIGINAL'
          : 'À LA UNE')
        : old == null ? '' : 'PROMO',
      categories: productCategories || [],
      isNew: updatedProductIds.has(Number(id)),
      featuredRank: featuredOrder.has(Number(id)) ? featuredOrder.get(Number(id)) : null,
      checkedAt: updatedProductIds.has(Number(id)) ? '2026-12-07' : null
    };
  });
  window.ubbCatalog = {
    categories,
    products,
    featuredProductIds,
    source: origin + '/fr/',
    updatedAt: '2026-10-26',
    collectionsCheckedAt: '2026-12-07'
  };
})();
