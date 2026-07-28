document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  initHeroSlider();
  initSearchScroll();
  initSearchLive();
  initFilters();          // filtros SPA só para produtos
  renderProducts();       // render padrão (home)
  renderFavoritos();      // render somente na página favoritos
  updateFavBadge(getFavoritosIds().length);
});

/* ============================================================
   1. MENU MOBILE
============================================================ */
function initMobileMenu() {
  const btnMobile = document.getElementById("btnMobile");
  const navMenu = document.getElementById("navMenu");

  if (!btnMobile || !navMenu) return;

  btnMobile.addEventListener("click", (e) => {
    e.stopPropagation();
    navMenu.classList.toggle("active");
    btnMobile.classList.toggle("active");
  });

  // Fechar ao clicar fora
  document.addEventListener("click", (e) => {
    if (!navMenu.contains(e.target) && !btnMobile.contains(e.target)) {
      navMenu.classList.remove("active");
      btnMobile.classList.remove("active");
    }
  });
}

/* ============================================================
   2. UTIL: DETECTA PÁGINA
============================================================ */
function isFavoritosPage() {
  return document.body?.dataset?.page === "favoritos";
}

/* ============================================================
   3. RENDERIZAÇÃO DE PRODUTOS (HOME)
============================================================ */
function renderProducts() {
  if (isFavoritosPage()) return;

  const grid = document.querySelector(".grid-produtos");
  if (!grid) {
    console.warn("Elemento .grid-produtos não encontrado no HTML.");
    return;
  }

  if (!Array.isArray(window.produtos)) {
    console.warn("window.produtos não foi carregado.");
    return;
  }

  const formatBRL = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  grid.innerHTML = window.produtos
    .map((produto, index) => {
      const preco = Number.isFinite(produto.preco)
        ? formatBRL.format(produto.preco)
        : "R$ 0,00";

      const delay = index * 100;

      return `
        <article class="card fade-in" style="animation-delay: ${delay}ms">
          <div class="card-image-wrapper">
            <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy">
            ${produto.desconto ? `<span class="tag-desconto">-${produto.desconto}%</span>` : ""}
          </div>

          <div class="card-content">
            <h3>${produto.nome}</h3>
            <p class="card-desc">${produto.descricao || "Peça exclusiva artesanal."}</p>

            <div class="card-bottom">
              <span class="price">${preco}</span>

              <div class="actions">
                <button class="btn-icon btn-fav" aria-label="Favoritar" data-id="${produto._id}" onclick="toggleFav(this)">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                  </svg>
                </button>
                <button class="btn-add-cart" onclick="addToCart('${produto.nome}')">Adicionar</button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

/* ============================================================
   4. FILTROS (ATUALIZA SOMENTE OS PRODUTOS)
============================================================ */
function initFilters() {
  const filtros = document.getElementById("filtros");
  const grid = document.querySelector(".grid-produtos");
  if (!filtros || !grid) return;

  filtros.addEventListener("click", async (e) => {
    const btn = e.target.closest(".btn-filtro");
    if (!btn) return;

    filtros.querySelectorAll(".btn-filtro").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const url = btn.dataset.url;
    if (!url) return;

    try {
      const res = await fetch(url, {
        headers: { "X-Requested-With": "fetch" },
      });

      const html = await res.text();
      const parsed = parseProdutosFromHtml(html);
      if (!parsed) {
        console.warn("Não achei o script com window.produtos no HTML retornado.");
        return;
      }

      window.produtos = parsed;
      renderProducts();

      // atualiza URL sem reload
      history.pushState({ produtosRoute: true }, "", url);

      // opcional: rola até produtos
      document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth", block: "start" });

    } catch (err) {
      console.error("Erro ao filtrar produtos:", err);
    }
  });

  // Voltar/avançar do navegador:
  window.addEventListener("popstate", () => {
    // ✅ Se for só âncora (#hero/#sobre), não faz nada (nav funciona)
    if (location.hash) return;

    // Se voltar pra uma rota (/toalhas etc), recarrega somente a lista (sem mexer no resto)
    carregarProdutosDaRota(location.pathname);
  });
}

async function carregarProdutosDaRota(url) {
  try {
    const res = await fetch(url, {
      headers: { "X-Requested-With": "fetch" },
    });

    const html = await res.text();

    const parsed = parseProdutosFromHtml(html);
    if (!parsed) return;

    window.produtos = parsed;
    renderProducts();
  } catch (err) {
    console.error("Erro ao carregar produtos da rota:", err);
  }
}

function parseProdutosFromHtml(html) {
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = html;

  const script = Array.from(tempDiv.querySelectorAll("script")).find((s) =>
    /window\.produtos\s*=/.test(s.innerHTML)
  );

  if (!script) return null;

  const match = script.innerHTML.match(/window\.produtos\s*=\s*(\[[\s\S]*?\]);/);
  if (!match) return null;

  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

/* ============================================================
   5. FAVORITOS
============================================================ */
function getFavoritosIds() {
  let ids = [];

  try {
    const stored = localStorage.getItem("favoritos");
    ids = stored ? JSON.parse(stored) : [];
  } catch {
    ids = [];
  }

  if (!Array.isArray(ids)) ids = [];

  // fallback (seed do server)
  if (ids.length === 0) {
    const seed = document.body?.dataset?.favoritos;
    if (seed) {
      ids = seed.split(",").map((v) => v.trim()).filter(Boolean);
    }
  }

  return ids;
}

function setFavoritosIds(ids) {
  const safeIds = Array.isArray(ids) ? ids : [];
  localStorage.setItem("favoritos", JSON.stringify(safeIds));
  updateFavBadge(safeIds.length);
}

function updateFavBadge(count) {
  const badge = document.getElementById("fav-count");
  if (badge) badge.textContent = String(count);
}

function renderFavoritos() {
  if (!isFavoritosPage()) return;

  const grid = document.querySelector(".grid-produtos");
  const emptyState = document.getElementById("empty-state");
  if (!grid) return;

  if (!Array.isArray(window.produtos)) {
    console.warn("window.produtos nao foi carregado.");
    return;
  }

  const favoritosIds = getFavoritosIds();
  const favoritos = window.produtos.filter((p) => favoritosIds.includes(p._id));

  if (favoritos.length === 0) {
    grid.innerHTML = "";
    if (emptyState) emptyState.style.display = "block";
    return;
  }

  if (emptyState) emptyState.style.display = "none";

  const formatBRL = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  grid.innerHTML = favoritos
    .map((produto, index) => {
      const preco = Number.isFinite(produto.preco)
        ? formatBRL.format(produto.preco)
        : "R$ 0,00";

      const delay = index * 100;

      return `
        <article class="card fade-in" style="animation-delay: ${delay}ms">
          <div class="card-image-wrapper">
            <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy">
            ${produto.desconto ? `<span class="tag-desconto">-${produto.desconto}%</span>` : ""}
          </div>

          <div class="card-content">
            <h3>${produto.nome}</h3>
            <p class="card-desc">${produto.descricao || "Peça exclusiva artesanal."}</p>

            <div class="card-bottom">
              <span class="price">${preco}</span>

              <div class="actions">
                <button class="btn-icon active" style="color:red; border-color:red;" title="Remover" onclick="removeFromFavoritos('${produto._id}')">
                  ✕
                </button>
                <button class="btn-add-cart" onclick="addToCart('${produto.nome}')">Adicionar</button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

window.removeFromFavoritos = function (id) {
  const ids = getFavoritosIds();
  const nextIds = ids.filter((itemId) => itemId !== id);
  setFavoritosIds(nextIds);
  renderFavoritos();
  showToast("Removido dos favoritos");
};

/* ============================================================
   6. CARRINHO + TOAST + FAV (UI)
============================================================ */
let cartCount = 0;

window.addToCart = function (nomeProduto) {
  cartCount++;
  updateCartBadge();
  showToast(`"${nomeProduto}" foi adicionado ao carrinho! `);
};

window.toggleFav = function (btn) {
  btn.classList.toggle("active");
  const isActive = btn.classList.contains("active");
  const produtoId = btn.dataset.id;

  if (isActive) {
    btn.style.fill = "var(--accent)";
    btn.style.color = "var(--accent)";
    if (produtoId) {
      console.log("Favoritado:", produtoId);
    }
    showToast("Adicionado aos favoritos");
  } else {
    btn.style.fill = "none";
    btn.style.color = "currentColor";
  }
};

function updateCartBadge() {
  const badges = document.querySelectorAll("#cart-count");
  badges.forEach((b) => {
    b.textContent = String(cartCount);
    b.classList.add("bump");
    setTimeout(() => b.classList.remove("bump"), 300);
  });
}

function showToast(message) {
  let toastContainer = document.querySelector(".toast-container");
  if (!toastContainer) {
    toastContainer = document.createElement("div");
    toastContainer.className = "toast-container";
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("hide");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* ============================================================
   7. HERO SLIDER
============================================================ */
function initHeroSlider() {
  const slider = document.querySelector(".hero-slider");
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll(".slide"));
  const prevBtn = slider.querySelector(".hero-control.prev");
  const nextBtn = slider.querySelector(".hero-control.next");

  let current = slides.findIndex((s) => s.classList.contains("active"));
  if (current < 0) current = 0;

  let autoTimer = null;

  const showSlide = (index) => {
    const total = slides.length;
    if (!total) return;

    const nextIndex = (index + total) % total;
    slides.forEach((slide, idx) => slide.classList.toggle("active", idx === nextIndex));
    current = nextIndex;
  };

  const startAutoPlay = () => {
    stopAutoPlay();
    autoTimer = setInterval(() => showSlide(current + 1), 5000);
  };

  const stopAutoPlay = () => {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  };

  prevBtn?.addEventListener("click", () => {
    showSlide(current - 1);
    startAutoPlay();
  });

  nextBtn?.addEventListener("click", () => {
    showSlide(current + 1);
    startAutoPlay();
  });

  slider.addEventListener("mouseenter", stopAutoPlay);
  slider.addEventListener("mouseleave", startAutoPlay);

  if (slides.length > 1) startAutoPlay();
  else if (slides[0]) slides[0].classList.add("active");
}

/* ============================================================
   8. SEARCH SCROLL
============================================================ */
function initSearchScroll() {
  const searchInput = document.getElementById("search");
  const produtosSection = document.getElementById("produtos");

  if (!searchInput || !produtosSection) return;

  const scrollToProdutos = () => {
    produtosSection.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  searchInput.addEventListener("focus", scrollToProdutos);
  searchInput.addEventListener("click", scrollToProdutos);
}

function initSearchLive() {
  const searchInput = document.getElementById("search");
  if (!searchInput) return;

  let debounceId = null;

  searchInput.addEventListener("input", () => {
    const value = searchInput.value.trim();

    if (debounceId) {
      clearTimeout(debounceId);
    }

    debounceId = setTimeout(async () => {
      if (!value) {
        carregarProdutosDaRota(location.pathname);
        return;
      }

      try {
        const res = await fetch(`/busca?q=${encodeURIComponent(value)}`, {
          headers: { "X-Requested-With": "fetch" },
        });

        const html = await res.text();
        const parsed = parseProdutosFromHtml(html);

        if (!parsed) {
          console.warn("Nao achei window.produtos no HTML da busca.");
          return;
        }

        window.produtos = parsed;
        renderProducts();
      } catch (err) {
        console.error("Erro ao buscar produtos:", err);
      }
    }, 250);
  });
}
